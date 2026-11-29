import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api';
import { AuthService, User } from '../../services/auth.service';
import { AppStateService } from '../../services/app-state';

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
  isEditing = signal(false);
  editName = '';
  selectedFile = signal<File | null>(null);
  previewUrl = signal<string | null>(null);
  fileName = signal('');
  uploading = signal(false);
  uploadError = signal('');
  dragging = signal(false);

  ngOnInit() {
    const currentUser = this.auth.currentUser();
    if (currentUser) {
      this.usuario.set(currentUser);
    } else {
      this.loadUserFromAPI();
    }
  }

  private loadUserFromAPI() {
    const token = localStorage.getItem('huasteca_token');
    if (token) {
      this.api.getPerfil().subscribe({
        next: (data: User) => this.usuario.set(data),
        error: (err: any) => {
          console.error('Error loading profile:', err);
          this.usuario.set(null);
        }
      });
    }
  }

  startEdit() {
    this.editName = this.usuario()?.name || '';
    this.isEditing.set(true);
    this.uploadError.set('');
  }

  cancelEdit() {
    this.isEditing.set(false);
    this.clearSelectedImage();
  }

  onFileSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (file) this.useFile(file);
    input.value = '';
  }

  onDragOver(event: DragEvent) {
    event.preventDefault();
    if (this.isEditing()) this.dragging.set(true);
  }

  onDragLeave() {
    this.dragging.set(false);
  }

  onDrop(event: DragEvent) {
    event.preventDefault();
    this.dragging.set(false);
    const file = event.dataTransfer?.files?.[0];
    if (file && this.isEditing()) this.useFile(file);
  }

  private useFile(file: File) {
    this.uploadError.set('');
    if (!file.type.startsWith('image/')) {
      this.uploadError.set('Selecciona un archivo de imagen');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      this.uploadError.set('La imagen debe pesar menos de 2 MB');
      return;
    }
    this.selectedFile.set(file);
    this.fileName.set(file.name);
    const reader = new FileReader();
    reader.onload = () => this.previewUrl.set(reader.result as string);
    reader.readAsDataURL(file);
  }

  clearSelectedImage() {
    this.selectedFile.set(null);
    this.previewUrl.set(null);
    this.fileName.set('');
    this.uploadError.set('');
  }

  saveProfile() {
    const user = this.usuario();
    if (!user || this.uploading()) return;

    const pictureUrl = user.picture_url || '';
    if (this.selectedFile()) {
      this.uploading.set(true);
      this.uploadError.set('');
      this.api.uploadProfileImage(this.selectedFile()!).subscribe({
        next: (res) => {
          this.uploading.set(false);
          this.updateUserProfile(res.url);
        },
        error: (err) => {
          this.uploading.set(false);
          this.uploadError.set('No se pudo subir la imagen');
          console.error('Error uploading image:', err);
        }
      });
    } else {
      this.updateUserProfile(pictureUrl);
    }
  }

  private updateUserProfile(pictureUrl: string) {
    this.api.updateProfile({
      name: this.editName,
      picture_url: pictureUrl
    }).subscribe({
      next: (res) => {
        this.usuario.set(res.user);
        if (res.user) {
          this.auth.updateUser(res.user);
        }
        this.isEditing.set(false);
        this.clearSelectedImage();
      },
      error: (err) => console.error('Error updating profile:', err)
    });
  }

  logout() {
    this.usuario.set(null);
    this.auth.logout();
    this.state.navigateTo('login');
  }
}
