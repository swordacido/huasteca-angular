import { Component, OnDestroy, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api';
import { AuthService } from '../../services/auth.service';
import { ChatPanel } from '../chat/chat-panel';
import { Product, Venta } from '../../models/types';

@Component({
  selector: 'app-seller',
  standalone: true,
  imports: [CommonModule, FormsModule, ChatPanel],
  templateUrl: './seller.html',
  styleUrl: './seller.scss',
})
export class Seller implements OnInit, OnDestroy {
  private api = inject(ApiService);
  auth = inject(AuthService);
  private refreshTimer?: number;

  misProductos = signal<Product[]>([]);
  loading = signal(true);
  loadError = signal(false);
  showModal = signal(false);
  isEditing = signal(false);
  ventas = signal<Venta[]>([]);
  selectedFile = signal<File | null>(null);
  previewUrl = signal<string | null>(null);
  chatOpen = signal(false);
  total = signal(0);

  productForm = { id: '', nombre: '', descripcion: '', precio: 0, stock: 0, imagen_url: '', categoria: 'Artesanías' };

  ngOnInit() {
    this.loadMyProducts();
    this.loadMySales();
    this.refreshTimer = window.setInterval(() => { this.loadMyProducts(true); this.loadMySales(); }, 15000);
  }
  ngOnDestroy() { if (this.refreshTimer) clearInterval(this.refreshTimer); }

  loadMyProducts(silent = false) {
    if (!silent) this.loading.set(true);
    this.api.getMyProducts({ page: 1, limit: 100 }).subscribe({
      next: (res) => { this.misProductos.set(res.products || []); this.loading.set(false); this.loadError.set(false); },
      error: () => { this.loading.set(false); if (!silent) this.loadError.set(true); }
    });
  }

  loadMySales() {
    this.api.getMyVentas({ page: 1, limit: 100 }).subscribe({
      next: (res) => { this.ventas.set(res.ventas || []); this.total.set(res.total || (res.ventas || []).length); },
      error: () => {}
    });
  }

  openCreateModal() { this.isEditing.set(false); this.productForm = { id:'', nombre:'', descripcion:'', precio:0, stock:0, imagen_url:'', categoria:'Artesanías' }; this.selectedFile.set(null); this.previewUrl.set(null); this.showModal.set(true); }
  openEditModal(product: Product) { this.isEditing.set(true); this.productForm = { id:product.id, nombre:product.nombre, descripcion:product.descripcion, precio:product.precio, stock:product.stock, imagen_url:product.imagen_url, categoria:product.categoria || 'Artesanías' }; this.selectedFile.set(null); this.previewUrl.set(null); this.showModal.set(true); }
  onFileSelected(event: Event) { const input = event.target as HTMLInputElement; if (input.files?.[0]) { const file = input.files[0]; this.selectedFile.set(file); const reader = new FileReader(); reader.onload = () => this.previewUrl.set(reader.result as string); reader.readAsDataURL(file); } }
  removeImage() { this.selectedFile.set(null); this.previewUrl.set(null); if (!this.isEditing()) this.productForm.imagen_url = ''; }
  saveProduct() {
    if (this.selectedFile()) {
      this.api.uploadImage(this.selectedFile()!).subscribe({ next: (res) => { this.productForm.imagen_url = res.url; this.saveProductToAPI(); }, error: () => {} });
    } else this.saveProductToAPI();
  }
  private saveProductToAPI() {
    const payload = { nombre:this.productForm.nombre, descripcion:this.productForm.descripcion, precio:this.productForm.precio, stock:this.productForm.stock, imagen_url:this.productForm.imagen_url, categoria:this.productForm.categoria, imagenes: this.productForm.imagen_url ? [this.productForm.imagen_url] : [] };
    const done = () => { this.loadMyProducts(); this.showModal.set(false); };
    if (this.isEditing()) this.api.updateProduct(this.productForm.id, payload).subscribe({ next: done, error: () => {} });
    else this.api.createProduct(payload).subscribe({ next: done, error: () => {} });
  }
  deleteProduct(id: string) { if (confirm('¿Estás seguro de eliminar tu producto?')) this.api.deleteProduct(id).subscribe({ next: () => this.loadMyProducts() }); }
  toggleChat() { this.chatOpen.set(!this.chatOpen()); }
  closeModal() { this.showModal.set(false); }
  totalVendido() { return this.ventas().reduce((a, v) => a + v.total, 0); }
  unidadesVendidas() { return this.ventas().reduce((a, v) => a + v.cantidad, 0); }

  onImgError(event: Event) { (event.target as HTMLImageElement).style.display = 'none'; }
}
