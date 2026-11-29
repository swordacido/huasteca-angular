import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../services/api';
import { AppStateService } from '../../services/app-state';
import { CartService } from '../../services/cart.service';
import { categoryOf, galleryImages, PRODUCT_CATEGORIES, Product } from '../../models/types';

@Component({
  selector: 'app-productos',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './productos.html',
  styleUrl: './productos.scss',
})
export class Productos implements OnInit {
  private api = inject(ApiService);
  private state = inject(AppStateService);
  private cart = inject(CartService);

  productos = signal<Product[]>([]);
  loading = signal(true);
  selectedProduct = signal<Product | null>(null);
  selectedImage = signal('');
  quantity = signal(1);
  searchQuery = this.state.searchQuery;
  categoryOf = categoryOf;
  galleryImages = galleryImages;

  filteredProductos = computed(() => {
    const query = this.searchQuery().trim().toLowerCase();
    if (!query) return this.productos();
    return this.productos().filter(product =>
      `${product.nombre} ${product.descripcion || ''} ${product.categoria || ''} ${categoryOf(product)}`
        .toLowerCase()
        .includes(query)
    );
  });

  grupos = computed(() =>
    PRODUCT_CATEGORIES.map(nombre => ({
      nombre,
      productos: this.filteredProductos().filter(product => categoryOf(product) === nombre)
    }))
  );

  ngOnInit() {
    this.loadProducts();
  }

  loadProducts() {
    this.loading.set(true);
    this.api.getProducts().subscribe({
      next: (response) => {
        this.productos.set(response.products || []);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
      }
    });
  }

  clearSearch() {
    this.state.searchQuery.set('');
  }

  openProductModal(product: Product) {
    this.selectedProduct.set(product);
    this.selectedImage.set(galleryImages(product)[0] || '');
    this.quantity.set(1);
  }

  selectImage(url: string) {
    this.selectedImage.set(url);
  }

  closeModal() {
    this.selectedProduct.set(null);
  }

  addToCartWithQuantity() {
    const product = this.selectedProduct();
    if (product) {
      this.cart.addItem(product, this.quantity());
      this.closeModal();
      setTimeout(() => {
        this.state.openModal(`✓ ${product.nombre} (${this.quantity()} unidades) agregado al carrito`);
      }, 100);
    }
  }

  increaseQuantity() {
    const current = this.quantity();
    const maxStock = this.selectedProduct()?.stock || 1;
    if (current < maxStock) {
      this.quantity.set(current + 1);
    }
  }

  decreaseQuantity() {
    const current = this.quantity();
    if (current > 1) {
      this.quantity.set(current - 1);
    }
  }
}
