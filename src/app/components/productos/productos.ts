import { Component, OnDestroy, computed, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { ApiService } from '../../services/api';
import { AppStateService } from '../../services/app-state';
import { FavoritesService } from '../../services/favorites.service';
import { categoryOf, galleryImages, PRODUCT_CATEGORIES, Product } from '../../models/types';

@Component({
  selector: 'app-productos',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './productos.html',
  styleUrl: './productos.scss',
})
export class Productos implements OnInit, OnDestroy {
  private api = inject(ApiService);
  private state = inject(AppStateService);
  favorites = inject(FavoritesService);
  router = inject(Router);
  private refreshTimer?: number;

  productos = signal<Product[]>([]);
  loading = signal(true);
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
    this.refreshTimer = window.setInterval(() => this.loadProducts(true), 15000);
  }
  ngOnDestroy() { if (this.refreshTimer) clearInterval(this.refreshTimer); }

  loadProducts(silent = false) {
    if (!silent) this.loading.set(true);
    this.api.getProducts({ limit: 60 }).subscribe({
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

  openProduct(product: Product) {
    this.router.navigate(['/producto', product.id]);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  toggleFavorite(product: Product, event: Event) {
    event.stopPropagation();
    this.favorites.toggle(product.id);
  }

  discountPercent(product: Product): number {
    if (!product.precio_original || product.precio_original <= product.precio) return 0;
    return Math.round((1 - product.precio / product.precio_original) * 100);
  }

  onImgError(event: Event) {
    (event.target as HTMLImageElement).style.display = 'none';
  }
}
