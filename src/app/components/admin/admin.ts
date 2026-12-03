import { Component, OnDestroy, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api';
import { AuthService } from '../../services/auth.service';
import { ChatPanel } from '../chat/chat-panel';
import { ConsentCheckboxes } from '../legal/consent-checkboxes';
import { Order, Product, ProductDTO, ReturnRequest, User, Venta } from '../../models/types';
import { categoryOf, galleryImages, PRODUCT_CATEGORIES } from '../../models/types';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, FormsModule, ChatPanel, ConsentCheckboxes],
  templateUrl: './admin.html',
  styleUrl: './admin.scss',
})
export class Admin implements OnInit, OnDestroy {
  private api = inject(ApiService);
  auth = inject(AuthService);
  private refreshTimer?: number;

  productos = signal<Product[]>([]);
  ventas = signal<Venta[]>([]);
  orders = signal<Order[]>([]);
  usuarios = signal<User[]>([]);
  sellerApps = signal<any[]>([]);
  returns = signal<ReturnRequest[]>([]);
  returnComment: Record<string,string> = {};
  banDays: Record<string, number> = {};
  banReason: Record<string, string> = {};
  rolePick: Record<string, string> = {};
  loading = signal(true);
  activeTab = signal<'products' | 'ventas' | 'devoluciones' | 'usuarios' | 'solicitudes' | 'chat'>('products');

  showModal = signal(false);
  isEditing = signal(false);
  selectedProduct = signal<Product | null>(null);
  selectedFiles = signal<File[]>([]);
  previews = signal<string[]>([]);
  productAcceptTerms = signal(false);
  productAcceptPrivacy = signal(false);
  uploading = signal(false);
  uploadError = signal('');
  statusSaving = signal('');

  categorias = PRODUCT_CATEGORIES;
  categoryOf = categoryOf;
  galleryImages = galleryImages;
  productForm: ProductDTO = this.emptyForm();

  ngOnInit() {
    this.loadData();
    this.refreshTimer = window.setInterval(() => this.loadData(true), 15000);
  }
  ngOnDestroy() { if (this.refreshTimer) clearInterval(this.refreshTimer); }

  private emptyForm(): ProductDTO { return { nombre:'', descripcion:'', precio:0, stock:0, categoria:'Artesanías', imagen_url:'', imagenes:[] }; }

  loadData(silent = false) {
    if (!silent) this.loading.set(true);
    this.api.getProducts({ page: 1, limit: 100 }).subscribe({ next: (res) => { this.productos.set(res.products || []); this.loading.set(false); }, error: () => this.loading.set(false) });
    if (this.auth.currentUser()?.role === 'ADMIN') {
      this.api.getVentas({ page: 1, limit: 100 }).subscribe({ next: (res) => this.ventas.set(res.ventas || []), error: () => {} });
      this.api.getAdminOrders({ page: 1, limit: 100 }).subscribe({ next: (res) => this.orders.set(res.orders || []), error: () => {} });
      this.api.getUsers({ page: 1, limit: 100 }).subscribe({ next: (res) => { this.usuarios.set(res.users || []); for (const u of res.users || []) if (!this.rolePick[u.id]) this.rolePick[u.id] = u.role; }, error: () => {} });
      this.api.getSellerApplications().subscribe({ next: (res) => this.sellerApps.set(res.applications || []), error: () => {} });
    }
  }

  openAddProduct() { this.productAcceptTerms.set(false); this.productAcceptPrivacy.set(false); this.isEditing.set(false); this.selectedProduct.set(null); this.resetForm(); this.showModal.set(true); }
  openEditProduct(product: Product) { this.productAcceptTerms.set(false); this.productAcceptPrivacy.set(false);
    this.isEditing.set(true); this.selectedProduct.set(product);
    this.productForm = { nombre:product.nombre, descripcion:product.descripcion, precio:product.precio, stock:product.stock, categoria:product.categoria || categoryOf(product), imagen_url:product.imagen_url, imagenes:galleryImages(product) };
    this.clearFiles(); this.showModal.set(true);
  }
  closeModal() { this.showModal.set(false); this.resetForm(); }
  resetForm() { this.productForm = this.emptyForm(); this.clearFiles(); }
  private clearFiles() { this.previews().forEach(url => URL.revokeObjectURL(url)); this.selectedFiles.set([]); this.previews.set([]); this.uploadError.set(''); }

  onFilesSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    const files = Array.from(input.files || []).filter(f => f.type.startsWith('image/'));
    this.clearFiles(); this.selectedFiles.set(files); this.previews.set(files.map(f => URL.createObjectURL(f))); input.value = '';
  }
  removeImage(index: number) {
    const current = this.productForm.imagenes || [];
    const fileIndex = index - current.length;
    if (fileIndex >= 0) { URL.revokeObjectURL(this.previews()[fileIndex]); this.selectedFiles.set(this.selectedFiles().filter((_, i) => i !== fileIndex)); this.previews.set(this.previews().filter((_, i) => i !== fileIndex)); return; }
    const removed = current[index]; this.productForm.imagenes = current.filter((_, i) => i !== index); if (this.productForm.imagen_url === removed) this.productForm.imagen_url = this.productForm.imagenes?.[0] || '';
  }

  saveProduct() {
    const files = this.selectedFiles();
    if (files.length === 0) { this.saveProductToAPI(); return; }
    this.uploading.set(true); this.uploadError.set('');
    this.api.uploadImages(files).subscribe({
      next: (res) => { this.uploading.set(false); const prev = this.productForm.imagenes || []; this.productForm.imagenes = [...prev, ...res.urls]; this.productForm.imagen_url = this.productForm.imagen_url || res.urls[0]; this.clearFiles(); this.saveProductToAPI(); },
      error: () => { this.uploading.set(false); this.uploadError.set('No se pudieron subir las imágenes'); }
    });
  }
  private saveProductToAPI() {
    const done = () => { this.closeModal(); this.loadData(); };
    if (this.isEditing() && this.selectedProduct()) {
      this.api.updateProduct(this.selectedProduct()!.id, this.productForm).subscribe({ next: done, error: () => {} });
    } else {
      this.api.createProduct(this.productForm).subscribe({ next: done, error: () => {} });
    }
  }
  deleteProduct(product: Product) { if (confirm(`¿Eliminar "${product.nombre}"?`)) this.api.deleteProduct(product.id).subscribe({ next: () => this.loadData() }); }

  updateOrderStatus(order: Order, status: string) {
    this.statusSaving.set(order.id);
    this.api.updateOrderStatus(order.id, status).subscribe({ next: () => { this.statusSaving.set(''); this.loadData(); }, error: () => this.statusSaving.set('') });
  }

  getTotalStock() { return this.productos().reduce((s, p) => s + p.stock, 0); }
  getInventoryValue() { return this.productos().reduce((s, p) => s + (p.precio * p.stock), 0); }
  getTotalVentas() { return this.ventas().reduce((s, v) => s + v.total, 0); }
  getMonthlyVentas() { const now = new Date(); return this.ventas().filter(v => { const d = new Date(v.fecha); return d.getMonth()===now.getMonth() && d.getFullYear()===now.getFullYear(); }).reduce((s,v)=>s+v.total,0); }
  getUsuariosByRole(role: string) { return this.usuarios().filter(u => u.role === role).length; }

  canManageUser(u: User) { return u.role !== 'ADMIN' && u.id !== this.auth.currentUser()?.id; }
  isBanned(u: any) { return !!u.disabled || !!u.ban_type; }
  saveRole(u: User) {
    const role = this.rolePick[u.id] || u.role;
    this.api.updateUserRole(u.id, role).subscribe({ next: () => this.loadData(), error: (e) => alert(e?.error?.error || 'Error cambiando rol') });
  }
  banUser(u: User, type: 'TEMPORAL'|'PERMANENTE') {
    if (!confirm(`¿Aplicar baneo ${type.toLowerCase()} a ${u.email}?`)) return;
    this.api.banUser(u.id, { type, reason: this.banReason[u.id] || '', days: this.banDays[u.id] || 7 }).subscribe({ next: () => this.loadData(), error: (e) => alert(e?.error?.error || 'Error baneando') });
  }
  unbanUser(u: User) { this.api.unbanUser(u.id).subscribe({ next: () => this.loadData(), error: (e) => alert(e?.error?.error || 'Error') }); }
  expelUser(u: User) {
    if (!confirm(`¿Expulsar/eliminar cuenta de ${u.email}? Esta acción no se puede deshacer.`)) return;
    this.api.deleteUser(u.id).subscribe({ next: () => this.loadData(), error: (e) => alert(e?.error?.error || 'Error expulsando') });
  }
  reviewApp(app: any, approve: boolean) {
    const comment = prompt(approve ? 'Comentario de aprobación (opcional):' : 'Motivo de rechazo:') || '';
    this.api.reviewSellerApplication(app.id, approve, comment).subscribe({ next: () => this.loadData(), error: (e) => alert(e?.error?.error || 'Error') });
  }

  reviewReturn(r: ReturnRequest, approve: boolean) {
    const comment = this.returnComment[r.id] || '';
    this.api.reviewReturnRequest(r.id, approve, comment).subscribe({ next: () => this.loadData(), error: (e) => alert(e?.error?.error || 'Error al revisar devolución') });
  }

  onImgError(event: Event) { (event.target as HTMLImageElement).style.display = 'none'; }
}
