import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api';
import { AuthService, User } from '../../services/auth.service';
import { categoryOf, galleryImages, PRODUCT_CATEGORIES, Product, ProductDTO, Venta } from '../../models/types';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin.html',
  styleUrl: './admin.scss',
})
export class Admin implements OnInit {
  private api = inject(ApiService);
  auth = inject(AuthService);

  productos = signal<Product[]>([]);
  ventas = signal<Venta[]>([]);
  usuarios = signal<User[]>([]);
  loading = signal(true);
  activeTab = signal<'products' | 'ventas' | 'usuarios'>('products');

  showModal = signal(false);
  isEditing = signal(false);
  selectedProduct = signal<Product | null>(null);
  selectedFiles = signal<File[]>([]);
  previews = signal<string[]>([]);
  uploading = signal(false);
  uploadError = signal('');

  categorias = PRODUCT_CATEGORIES;
  categoryOf = categoryOf;
  galleryImages = galleryImages;

  productForm: ProductDTO = this.emptyForm();

  ngOnInit() {
    this.loadData();
  }

  private emptyForm(): ProductDTO {
    return {
      nombre: '',
      descripcion: '',
      precio: 0,
      stock: 0,
      categoria: 'Artesanías',
      imagen_url: '',
      imagenes: []
    };
  }

  loadData() {
    this.loading.set(true);
    this.api.getProducts().subscribe({
      next: (res) => {
        this.productos.set(res.products);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });

    if (this.auth.currentUser()?.role === 'ADMIN') {
      this.api.getVentas().subscribe({
        next: (res) => this.ventas.set(res.ventas || []),
        error: () => {}
      });
      this.api.getUsers().subscribe({
        next: (res) => this.usuarios.set(res.users || []),
        error: () => {}
      });
    }
  }

  openAddProduct() {
    this.isEditing.set(false);
    this.selectedProduct.set(null);
    this.resetForm();
    this.showModal.set(true);
  }

  openEditProduct(product: Product) {
    this.isEditing.set(true);
    this.selectedProduct.set(product);
    this.productForm = {
      nombre: product.nombre,
      descripcion: product.descripcion,
      precio: product.precio,
      stock: product.stock,
      categoria: product.categoria || categoryOf(product),
      imagen_url: product.imagen_url,
      imagenes: galleryImages(product)
    };
    this.clearFiles();
    this.showModal.set(true);
  }

  closeModal() {
    this.showModal.set(false);
    this.resetForm();
  }

  resetForm() {
    this.productForm = this.emptyForm();
    this.clearFiles();
  }

  private clearFiles() {
    this.previews().forEach(url => URL.revokeObjectURL(url));
    this.selectedFiles.set([]);
    this.previews.set([]);
    this.uploadError.set('');
  }

  onFilesSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    const files = Array.from(input.files || []).filter(file => file.type.startsWith('image/'));
    this.clearFiles();
    this.selectedFiles.set(files);
    this.previews.set(files.map(file => URL.createObjectURL(file)));
    input.value = '';
  }

  removeImage(index: number) {
    const fileIndex = index - (this.productForm.imagenes?.length || 0);
    if (fileIndex >= 0) {
      URL.revokeObjectURL(this.previews()[fileIndex]);
      this.selectedFiles.set(this.selectedFiles().filter((_, i) => i !== fileIndex));
      this.previews.set(this.previews().filter((_, i) => i !== fileIndex));
      return;
    }
    const imagenes = this.productForm.imagenes || [];
    const eliminada = imagenes[index];
    this.productForm.imagenes = imagenes.filter((_, i) => i !== index);
    if (this.productForm.imagen_url === eliminada) {
      this.productForm.imagen_url = this.productForm.imagenes?.[0] || '';
    }
  }

  saveProduct() {
    const files = this.selectedFiles();
    if (files.length === 0) {
      this.saveProductToAPI();
      return;
    }

    this.uploading.set(true);
    this.uploadError.set('');
    this.api.uploadImages(files).subscribe({
      next: (res) => {
        this.uploading.set(false);
        const anteriores = this.productForm.imagenes || [];
        this.productForm.imagenes = [...anteriores, ...res.urls];
        this.productForm.imagen_url = this.productForm.imagen_url || res.urls[0];
        this.clearFiles();
        this.saveProductToAPI();
      },
      error: (err) => {
        this.uploading.set(false);
        this.uploadError.set('No se pudieron subir las imágenes');
        console.error('Error uploading images:', err);
      }
    });
  }

  private saveProductToAPI() {
    if (this.isEditing()) {
      const product = this.selectedProduct();
      if (product) {
        this.api.updateProduct(product.id, this.productForm).subscribe({
          next: () => {
            this.closeModal();
            this.loadData();
          },
          error: (err) => console.error('Error updating product:', err)
        });
      }
    } else {
      this.api.createProduct(this.productForm).subscribe({
        next: () => {
          this.closeModal();
          this.loadData();
        },
        error: (err) => console.error('Error creating product:', err)
      });
    }
  }

  deleteProduct(product: Product) {
    if (confirm(`¿Estás seguro de eliminar "${product.nombre}"?`)) {
      this.api.deleteProduct(product.id).subscribe({
        next: () => this.loadData(),
        error: (err) => console.error('Error deleting product:', err)
      });
    }
  }

  getTotalStock(): number {
    return this.productos().reduce((sum, p) => sum + p.stock, 0);
  }

  getInventoryValue(): number {
    return this.productos().reduce((sum, p) => sum + (p.precio * p.stock), 0);
  }

  getTotalVentas(): number {
    return this.ventas().reduce((sum, v) => sum + v.total, 0);
  }

  getMonthlyVentas(): number {
    const now = new Date();
    return this.ventas()
      .filter(v => {
        const fecha = new Date(v.fecha);
        return fecha.getMonth() === now.getMonth() && fecha.getFullYear() === now.getFullYear();
      })
      .reduce((sum, v) => sum + v.total, 0);
  }

  getUsuariosByRole(role: string): number {
    return this.usuarios().filter(u => u.role === role).length;
  }
}
