import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api';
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
export class Perfil implements OnInit {
  private api = inject(ApiService);
  auth = inject(AuthService);
  private state = inject(AppStateService);

  usuario = signal<User | null>(null);
  orders = signal<Order[]>([]);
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
    if (currentUser) { this.usuario.set(currentUser as any); this.loadOrders(); }
    else this.loadUserFromAPI();
  }

  private loadUserFromAPI() {
    const token = localStorage.getItem('huasteca_token');
    if (token) {
      this.api.getPerfil().subscribe({
        next: (data: any) => { this.usuario.set(data); this.loadOrders(); },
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
}
