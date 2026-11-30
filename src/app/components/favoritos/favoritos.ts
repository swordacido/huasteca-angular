import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { ApiService } from '../../services/api';
import { FavoritesService } from '../../services/favorites.service';
import { galleryImages, Product } from '../../models/types';

@Component({
  selector: 'app-favoritos',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './favoritos.html',
  styleUrl: './favoritos.scss',
})
export class Favoritos implements OnInit {
  private api = inject(ApiService);
  router = inject(Router);
  favorites = inject(FavoritesService);

  products = signal<Product[]>([]);
  loading = signal(true);
  galleryImages = galleryImages;

  favoriteProducts = computed(() => {
    const ids = this.favorites.ids();
    return this.products().filter(product => ids.includes(product.id));
  });

  ngOnInit() {
    this.api.getProducts({ limit: 60 }).subscribe({
      next: (response) => {
        this.products.set(response.products || []);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  openProduct(product: Product) {
    this.router.navigate(['/producto', product.id]);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  remove(id: string) {
    this.favorites.remove(id);
  }
}
