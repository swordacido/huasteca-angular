import { Component, inject, OnDestroy, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api';
import { AuthService } from '../../services/auth.service';
import { AppStateService } from '../../services/app-state';
import { ChatMessage, Product, Venta } from '../../models/types';

@Component({
  selector: 'app-seller',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './seller.html',
  styleUrl: './seller.scss',
})
export class Seller implements OnInit, OnDestroy {
  private api = inject(ApiService);
  private state = inject(AppStateService);
  auth = inject(AuthService);

  misProductos = signal<Product[]>([]);
  loading = signal(true);
  loadError = signal(false);
  showModal = signal(false);
  isEditing = signal(false);
  ventas = signal<Venta[]>([]);
  selectedFile = signal<File | null>(null);
  previewUrl = signal<string | null>(null);
  chatOpen = signal(false);
  chatLoading = signal(false);
  chatSending = signal(false);
  chatText = '';
  chatMessages = signal<ChatMessage[]>([]);
  private chatTimer?: number;

  get canSend(): boolean {
    return this.auth.currentUser()?.role === 'VENDEDOR';
  }

  productForm = {
    id: '',
    nombre: '',
    descripcion: '',
    precio: 0,
    stock: 0,
    imagen_url: ''
  };

  ngOnInit() {
    this.loadMyProducts();
    this.loadMySales();
  }

  loadMyProducts() {
    this.loading.set(true);
    this.api.getMyProducts().subscribe({
      next: (response) => {
        this.misProductos.set(response.products || []);
        this.loading.set(false);
        this.loadError.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.loadError.set(true);
      }
    });
  }

  loadMySales() {
    this.api.getMyVentas().subscribe({
      next: (res) => this.ventas.set(res.ventas || []),
      error: (err) => console.error('Error loading sales:', err)
    });
  }

  openCreateModal() {
    this.isEditing.set(false);
    this.productForm = { id: '', nombre: '', descripcion: '', precio: 0, stock: 0, imagen_url: '' };
    this.selectedFile.set(null);
    this.previewUrl.set(null);
    this.showModal.set(true);
  }

  openEditModal(product: Product) {
    this.isEditing.set(true);
    this.productForm = { ...product };
    this.selectedFile.set(null);
    this.previewUrl.set(null);
    this.showModal.set(true);
  }

  onFileSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      const file = input.files[0];
      this.selectedFile.set(file);
      
      const reader = new FileReader();
      reader.onload = () => this.previewUrl.set(reader.result as string);
      reader.readAsDataURL(file);
    }
  }

  removeImage() {
    this.selectedFile.set(null);
    this.previewUrl.set(null);
    if (!this.isEditing()) {
      this.productForm.imagen_url = '';
    }
  }

  saveProduct() {
    if (this.selectedFile()) {
      this.api.uploadImage(this.selectedFile()!).subscribe({
        next: (res) => {
          this.productForm.imagen_url = res.url;
          this.saveProductToAPI();
        },
        error: (err) => console.error('Error uploading image:', err)
      });
    } else {
      this.saveProductToAPI();
    }
  }

  private saveProductToAPI() {
    if (this.isEditing()) {
      this.api.updateProduct(this.productForm.id, this.productForm).subscribe({
        next: () => {
          this.loadMyProducts();
          this.showModal.set(false);
        }
      });
    } else {
      this.api.createProduct(this.productForm).subscribe({
        next: () => {
          this.loadMyProducts();
          this.showModal.set(false);
        }
      });
    }
  }

  deleteProduct(id: string) {
    if (confirm('¿Estás seguro de eliminar tu producto?')) {
      this.api.deleteProduct(id).subscribe({
        next: () => this.loadMyProducts()
      });
    }
  }

  toggleChat() {
    const next = !this.chatOpen();
    this.chatOpen.set(next);
    if (next) {
      this.loadChatMessages();
      this.chatTimer = window.setInterval(() => this.loadChatMessages(true), 5000);
    } else if (this.chatTimer) {
      clearInterval(this.chatTimer);
      this.chatTimer = undefined;
    }
  }

  private loadChatMessages(silent = false) {
    if (!silent) this.chatLoading.set(true);
    this.api.getChatMessages().subscribe({
      next: (response) => {
        this.chatMessages.set(response.messages || []);
        this.chatLoading.set(false);
      },
      error: () => this.chatLoading.set(false)
    });
  }

  sendChatMessage() {
    const text = this.chatText.trim();
    if (!text || !this.canSend) return;

    this.chatSending.set(true);
    this.api.sendChatMessage(text).subscribe({
      next: () => {
        this.chatText = '';
        this.chatSending.set(false);
        this.loadChatMessages(true);
      },
      error: () => this.chatSending.set(false)
    });
  }

  openAyuda() {
    if (this.chatTimer) clearInterval(this.chatTimer);
    this.chatTimer = undefined;
    this.chatOpen.set(false);
    this.state.navigateTo('ayuda');
  }

  ngOnDestroy() {
    if (this.chatTimer) clearInterval(this.chatTimer);
  }

  closeModal() {
    this.showModal.set(false);
  }
}
