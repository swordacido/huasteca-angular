import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api';
import { AuthService } from '../../services/auth.service';
import { AppStateService } from '../../services/app-state';
import { Order, ReturnRequest, User } from '../../models/types';
import { ConsentCheckboxes } from '../legal/consent-checkboxes';

@Component({
  selector: 'app-perfil',
  standalone: true,
  imports: [CommonModule, FormsModule, ConsentCheckboxes],
  templateUrl: './perfil.html',
  styleUrl: './perfil.scss',
})
export class Perfil implements OnInit {
  private api = inject(ApiService);
  auth = inject(AuthService);
  private state = inject(AppStateService);

  usuario = signal<User | null>(null);
  orders = signal<Order[]>([]);
  returnReason: Record<string,string> = {};
  returnQty: Record<string,number> = {};
  returnMsg = signal(''); returnErr = signal('');
  sellerApps = signal<any[]>([]);
  sellerForm = { business_name:'', reason:'', products:'', business_proof:'', handling:'' };
  sellerMsg = signal(''); sellerErr = signal('');
  sellerAcceptTerms = signal(false); sellerAcceptPrivacy = signal(false);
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

  canReturn(order: Order): boolean {
    const created = new Date(order.created_at).getTime();
    return Date.now() - created <= 10 * 60 * 1000;
  }
  returnKey(orderId:string, productId:string){ return orderId+':'+productId; }
  requestReturn(order: Order, item: any) {
    this.returnMsg.set(''); this.returnErr.set('');
    const key = this.returnKey(order.id, item.producto_id);
    const reason = (this.returnReason[key] || '').trim();
    const cantidad = this.returnQty[key] || 1;
    this.api.createReturnRequest(order.id, { producto_id: item.producto_id, cantidad, reason }).subscribe({
      next: () => { this.returnMsg.set('Solicitud de devolución enviada. El vendedor/admin la revisará.'); this.loadOrders(); },
      error: (e) => this.returnErr.set(e?.error?.error || 'No se pudo solicitar la devolución')
    });
  }

  startEdit() {
    this.editName = this.usuario()?.name || '';
    this.editUbicacion = this.usuario()?.ubicacion || '';
    this.isEditing.set(true);
    this.uploadError.set('');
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
    if (!this.sellerAcceptTerms() || !this.sellerAcceptPrivacy()) { this.sellerErr.set('Debes aceptar Términos y Condiciones y Política de Privacidad.'); return; }
    this.api.createSellerApplication(this.sellerForm).subscribe({
      next: () => { this.sellerMsg.set('Solicitud enviada. Un administrador la revisará.'); this.sellerForm = { business_name:'', reason:'', products:'', business_proof:'', handling:'' }; this.loadSellerApps(); },
      error: (e) => this.sellerErr.set(e?.error?.error || 'No se pudo enviar la solicitud')
    });
  }
  canApplySeller() { const r = this.usuario()?.role; return r === 'CLIENTE'; }
  openLocationPicker() { this.startEdit(); }
}
