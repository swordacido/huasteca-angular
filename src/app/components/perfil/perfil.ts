import { Component, ElementRef, ViewChild, inject, OnInit, signal, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api';
import { environment } from '../../../environments/environment';
import { AuthService } from '../../services/auth.service';
import { AppStateService } from '../../services/app-state';
import { Order, User } from '../../models/types';

@Component({
  selector: 'app-perfil',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './perfil.html',
  styleUrl: './perfil.scss',
})
export class Perfil implements OnInit, AfterViewInit {
  private api = inject(ApiService);
  auth = inject(AuthService);
  private state = inject(AppStateService);

  usuario = signal<User | null>(null);
  orders = signal<Order[]>([]);
  sellerApps = signal<any[]>([]);
  sellerForm = { business_name:'', reason:'', products:'', business_proof:'', handling:'' };
  sellerMsg = signal(''); sellerErr = signal('');
  loadingOrders = signal(false);
  isEditing = signal(false);
  editName = '';
  editUbicacion = '';
  selectedFile = signal<File | null>(null);
  previewUrl = signal<string | null>(null);
  fileName = signal('');
  uploading = signal(false);
  uploadError = signal('');
  dragging = signal(false);
  @ViewChild('mapEl') mapEl?: ElementRef<HTMLDivElement>;
  map?: any; marker?: any; geocoder?: any; autocomplete?: any;
  mapsReady = signal(false);

  ngAfterViewInit() { this.loadGoogleMaps().then(()=> this.mapsReady.set(true)).catch(()=>{}); }
  ngOnInit() {
    const currentUser = this.auth.currentUser();
    if (currentUser) { this.usuario.set(currentUser as any); this.loadOrders(); this.loadSellerApps(); }
    else this.loadUserFromAPI();
  }

  private loadUserFromAPI() {
    const token = localStorage.getItem('huasteca_token');
    if (token) {
      this.api.getPerfil().subscribe({
        next: (data: any) => { this.usuario.set(data); this.loadOrders(); this.loadSellerApps(); },
        error: () => this.usuario.set(null)
      });
    }
  }

  loadOrders() {
    if (!this.auth.isAuthenticated()) return;
    this.loadingOrders.set(true);
    this.api.getOrders({ page: 1, limit: 20 }).subscribe({
      next: (res) => { this.orders.set(res.orders || []); this.loadingOrders.set(false); },
      error: () => this.loadingOrders.set(false)
    });
  }

  startEdit() {
    this.editName = this.usuario()?.name || '';
    this.editUbicacion = this.usuario()?.ubicacion || '';
    this.isEditing.set(true);
    this.uploadError.set('');
    setTimeout(()=>this.initMap(), 150);
  }
  cancelEdit() { this.isEditing.set(false); this.clearSelectedImage(); }
  onFileSelected(event: Event) { const input = event.target as HTMLInputElement; const file = input.files?.[0]; if (file) this.useFile(file); input.value = ''; }
  onDragOver(event: DragEvent) { event.preventDefault(); if (this.isEditing()) this.dragging.set(true); }
  onDragLeave() { this.dragging.set(false); }
  onDrop(event: DragEvent) { event.preventDefault(); this.dragging.set(false); const file = event.dataTransfer?.files?.[0]; if (file && this.isEditing()) this.useFile(file); }
  private useFile(file: File) {
    this.uploadError.set('');
    if (!file.type.startsWith('image/')) { this.uploadError.set('Selecciona un archivo de imagen'); return; }
    if (file.size > 2 * 1024 * 1024) { this.uploadError.set('La imagen debe pesar menos de 2 MB'); return; }
    this.selectedFile.set(file); this.fileName.set(file.name);
    const reader = new FileReader(); reader.onload = () => this.previewUrl.set(reader.result as string); reader.readAsDataURL(file);
  }
  clearSelectedImage() { this.selectedFile.set(null); this.previewUrl.set(null); this.fileName.set(''); this.uploadError.set(''); }

  saveProfile() {
    const user = this.usuario();
    if (!user || this.uploading()) return;
    const pictureUrl = user.picture_url || '';
    if (this.selectedFile()) {
      this.uploading.set(true); this.uploadError.set('');
      this.api.uploadProfileImage(this.selectedFile()!).subscribe({
        next: (res) => { this.uploading.set(false); this.updateUserProfile(res.url); },
        error: () => { this.uploading.set(false); this.uploadError.set('No se pudo subir la imagen'); }
      });
    } else this.updateUserProfile(pictureUrl);
  }

  private updateUserProfile(pictureUrl: string) {
    this.api.updateProfile({ name: this.editName, picture_url: pictureUrl, ubicacion: this.editUbicacion.trim() }).subscribe({
      next: (res) => { this.usuario.set(res.user as any); this.auth.updateUser(res.user as any); this.isEditing.set(false); this.clearSelectedImage(); },
      error: () => {}
    });
  }

  logout() { this.usuario.set(null); this.auth.logout(); this.state.navigateTo('login'); }
  statusClass(status?: string) { return (status || 'pendiente').toLowerCase(); }

  loadSellerApps() {
    if (!this.auth.isAuthenticated()) return;
    this.api.getMySellerApplications().subscribe({ next: (r) => this.sellerApps.set(r.applications || []), error: () => {} });
  }
  submitSellerApp() {
    this.sellerMsg.set(''); this.sellerErr.set('');
    this.api.createSellerApplication(this.sellerForm).subscribe({
      next: () => { this.sellerMsg.set('Solicitud enviada. Un administrador la revisará.'); this.sellerForm = { business_name:'', reason:'', products:'', business_proof:'', handling:'' }; this.loadSellerApps(); },
      error: (e) => this.sellerErr.set(e?.error?.error || 'No se pudo enviar la solicitud')
    });
  }
  canApplySeller() { const r = this.usuario()?.role; return r === 'CLIENTE'; }

  private loadGoogleMaps(): Promise<void> {
    if ((window as any).google?.maps) return Promise.resolve();
    if ((window as any).__gmapsPromise) return (window as any).__gmapsPromise;
    (window as any).__gmapsPromise = new Promise<void>((resolve, reject) => {
      const key = (environment as any).googleMapsKey || (window as any).__GMAPS_KEY || '';
      if (!key) { reject('no key'); return; }
      const s = document.createElement('script');
      s.src = `https://maps.googleapis.com/maps/api/js?key=${key}&libraries=places&language=es&region=MX`;
      s.async = true; s.defer = true; s.onload = () => resolve(); s.onerror = reject; document.head.appendChild(s);
    });
    return (window as any).__gmapsPromise;
  }
  initMap() {
    const g = (window as any).google; if (!g?.maps || !this.mapEl) return;
    if (this.map) { setTimeout(() => g.maps.event.trigger(this.map, 'resize'), 50); return; }
    const fallback = { lat: 19.4326, lng: -99.1332 };
    this.map = new g.maps.Map(this.mapEl.nativeElement, { center: fallback, zoom: 12, mapTypeControl: false, streetViewControl: false, fullscreenControl: true });
    this.marker = new g.maps.Marker({ map: this.map, position: fallback, draggable: true, animation: g.maps.Animation.DROP });
    this.geocoder = new g.maps.Geocoder();
    const input = document.getElementById('ubicacion-input') as HTMLInputElement;
    if (input) {
      this.autocomplete = new g.maps.places.Autocomplete(input, { fields: ['formatted_address','geometry','name'], componentRestrictions: { country: 'mx' } });
      this.autocomplete.addListener('place_changed', () => {
        const place = this.autocomplete.getPlace();
        if (!place?.geometry?.location) return;
        this.map.panTo(place.geometry.location); this.map.setZoom(16); this.marker.setPosition(place.geometry.location);
        this.editUbicacion = place.formatted_address || place.name || this.editUbicacion;
      });
    }
    this.map.addListener('click', (e: any) => { this.marker.setPosition(e.latLng); this.reverseGeocode(e.latLng); });
    this.marker.addListener('dragend', (e: any) => this.reverseGeocode(e.latLng));
    if (this.editUbicacion?.trim()) this.geocodeAddress(this.editUbicacion.trim());
  }
  geocodeAddress(address: string) {
    const g = (window as any).google; if (!this.geocoder || !g) return;
    this.geocoder.geocode({ address, componentRestrictions: { country: 'MX' } }, (res: any[]) => {
      if (res?.[0]?.geometry?.location) { this.map.panTo(res[0].geometry.location); this.map.setZoom(15); this.marker.setPosition(res[0].geometry.location); }
    });
  }
  reverseGeocode(latLng: any) {
    const g = (window as any).google; if (!this.geocoder || !g) return;
    this.geocoder.geocode({ location: latLng }, (res: any[]) => {
      if (res?.[0]) this.editUbicacion = res[0].formatted_address;
    });
  }
  openLocationPicker() { this.startEdit(); setTimeout(()=>this.initMap(), 100); }
}
