import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiService } from '../../services/api';
import { AppStateService } from '../../services/app-state';
import { AuthService } from '../../services/auth.service';
import { CartService } from '../../services/cart.service';
import { FavoritesService } from '../../services/favorites.service';
import { categoryOf, galleryImages, Product, Review, SellerInfo } from '../../models/types';
import { ConsentCheckboxes } from '../legal/consent-checkboxes';

@Component({
  selector: 'app-producto-detalle',
  standalone: true,
  imports: [CommonModule, FormsModule, ConsentCheckboxes],
  templateUrl: './producto-detalle.html',
  styleUrl: './producto-detalle.scss',
})
export class ProductoDetalle implements OnInit {
  private route = inject(ActivatedRoute);
  router = inject(Router);
  private api = inject(ApiService);
  private cart = inject(CartService);
  private state = inject(AppStateService);
  favorites = inject(FavoritesService);

  auth = inject(AuthService);

  product = signal<Product | null>(null);
  seller = signal<SellerInfo | null>(null);
  reviews = signal<Review[]>([]);
  similar = signal<Product[]>([]);
  averageRating = signal(0);
  ratingCount = signal(0);
  loading = signal(true);
  error = signal('');
  selectedImage = signal('');
  quantity = signal(1);
  userRating = signal(0);
  userComment = signal('');
  savingReview = signal(false);
  reviewAcceptTerms = signal(false);
  reviewAcceptPrivacy = signal(false);
  reviewMessage = signal('');
  deletingProduct = signal(false);
  shareOpen = signal(false);
  shareMessage = signal('');

  categoryOf = categoryOf;
  galleryImages = galleryImages;

  isAdmin = computed(() => this.auth.currentUser()?.role === 'ADMIN');
  canReview = computed(() => this.auth.isAuthenticated());
  images = computed(() => {
    const product = this.product();
    return product ? galleryImages(product) : [];
  });

  ngOnInit() {
    this.route.paramMap.subscribe(params => {
      const id = params.get('id');
      if (id) {
        this.load(id);
      } else {
        this.error.set('Producto no encontrado');
        this.loading.set(false);
      }
    });
  }

  load(id: string) {
    this.loading.set(true);
    this.error.set('');
    this.reviewMessage.set('');
    this.quantity.set(1);
    this.userRating.set(0);
    this.userComment.set('');

    this.api.getProduct(id).subscribe({
      next: (detail) => {
        this.product.set(detail.product);
        this.seller.set(detail.vendedor || null);
        this.selectedImage.set(galleryImages(detail.product)[0] || '');
        this.loadReviews(id);
        this.api.getProducts({ limit: 60 }).subscribe({
          next: (response) => {
            const category = categoryOf(detail.product);
            const matches = (response.products || []).filter(
              item => item.id !== detail.product.id && categoryOf(item) === category
            );
            this.similar.set(matches.slice(0, 8));
          },
          error: () => this.similar.set([]),
        });
        this.loading.set(false);
      },
      error: () => {
        this.error.set('No pudimos cargar este producto. Intenta de nuevo más tarde.');
        this.loading.set(false);
      },
    });
  }

  loadReviews(id: string) {
    this.api.getProductReviews(id, { limit: 50 }).subscribe({
      next: (response) => {
        this.reviews.set(response.reviews || []);
        this.averageRating.set(response.average_rating || 0);
        this.ratingCount.set(response.rating_count || 0);
      },
      error: () => {
        this.reviews.set([]);
        this.averageRating.set(0);
        this.ratingCount.set(0);
      },
    });
  }

  starNumbers(value: number): number[] {
    return Array.from({ length: 5 }, (_, index) => index + 1);
  }

  selectImage(url: string) {
    this.selectedImage.set(url);
  }

  increaseQuantity() {
    const max = this.product()?.stock || 1;
    if (this.quantity() < max) this.quantity.set(this.quantity() + 1);
  }

  decreaseQuantity() {
    if (this.quantity() > 1) this.quantity.set(this.quantity() - 1);
  }

  addToCart() {
    const product = this.product();
    if (!product) return;
    this.cart.addItem(product, this.quantity());
    this.state.openModal(`✓ ${product.nombre} (${this.quantity()} unidades) agregado al carrito`);
  }

  buyNow() {
    this.addToCart();
    this.router.navigate(['/carrito']);
  }

  submitReview() {
    if (!this.reviewAcceptTerms() || !this.reviewAcceptPrivacy()) { this.reviewMessage.set('Debes aceptar Términos y Condiciones y Política de Privacidad.'); return; }
    const product = this.product();
    if (!product || !this.canReview()) {
      this.router.navigate(['/login']);
      return;
    }
    if (!this.userRating()) {
      this.reviewMessage.set('Selecciona de 1 a 5 estrellas antes de opinar.');
      return;
    }
    this.savingReview.set(true);
    this.reviewMessage.set('');
    this.api.createReview(product.id, this.userRating(), this.userComment()).subscribe({
      next: () => {
        this.savingReview.set(false);
        this.reviewMessage.set('¡Gracias! Tu opinión se guardó correctamente.');
        this.userComment.set('');
        this.loadReviews(product.id);
      },
      error: () => {
        this.savingReview.set(false);
        this.reviewMessage.set('No pudimos guardar tu opinión. Intenta de nuevo.');
      },
    });
  }

  deleteReview(review: Review) {
    if (!this.isAdmin() || !window.confirm('¿Eliminar esta opinión?')) return;
    const product = this.product();
    if (!product) return;
    this.api.deleteReview(review.id).subscribe({
      next: () => this.loadReviews(product.id),
      error: () => this.reviewMessage.set('No se pudo eliminar la opinión.'),
    });
  }

  deleteProduct() {
    const product = this.product();
    if (!product || !this.isAdmin() || !window.confirm(`¿Eliminar definitivamente "${product.nombre}"?`)) return;
    this.deletingProduct.set(true);
    this.api.deleteProduct(product.id).subscribe({
      next: () => {
        this.deletingProduct.set(false);
        this.state.openModal(`✓ "${product.nombre}" fue eliminado`);
        this.router.navigate(['/inicio']);
      },
      error: () => {
        this.deletingProduct.set(false);
        this.state.openModal('No se pudo eliminar el producto');
      },
    });
  }

  openProduct(product: Product) {
    this.router.navigate(['/producto', product.id]);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  goToLogin() {
    this.router.navigate(['/login']);
  }

  toggleFavorite() {
    const product = this.product();
    if (product) this.favorites.toggle(product.id);
  }

  discountPercent(product: Product): number {
    if (!product.precio_original || product.precio_original <= product.precio) return 0;
    return Math.round((1 - product.precio / product.precio_original) * 100);
  }

  shareUrl(): string {
    return window.location.href;
  }

  private shareText(): string {
    const product = this.product();
    return product ? `Mira ${product.nombre} en Huasteca por $${product.precio}` : 'Mira este producto en Huasteca';
  }

  gmailUrl(): string {
    return `https://mail.google.com/mail/?view=cm&fs=1&su=${encodeURIComponent(this.shareText())}&body=${encodeURIComponent(this.shareUrl())}`;
  }

  whatsappUrl(): string {
    return `https://wa.me/?text=${encodeURIComponent(`${this.shareText()} ${this.shareUrl()}`)}`;
  }

  telegramUrl(): string {
    return `https://t.me/share/url?url=${encodeURIComponent(this.shareUrl())}&text=${encodeURIComponent(this.shareText())}`;
  }

  facebookUrl(): string {
    return `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(this.shareUrl())}`;
  }

  twitterUrl(): string {
    return `https://twitter.com/intent/tweet?url=${encodeURIComponent(this.shareUrl())}&text=${encodeURIComponent(this.shareText())}`;
  }

  toggleShare() {
    this.shareOpen.set(!this.shareOpen());
    this.shareMessage.set('');
  }

  async copyLink() {
    try {
      await navigator.clipboard.writeText(this.shareUrl());
      this.shareMessage.set('Enlace copiado al portapapeles.');
    } catch {
      this.shareMessage.set('No se pudo copiar. Puedes copiar la URL del navegador.');
    }
  }

  async systemShare() {
    if (navigator.share) {
      try {
        await navigator.share({ title: 'Huasteca', text: this.shareText(), url: this.shareUrl() });
        this.shareMessage.set('¡Compartido!');
      } catch {
        this.shareMessage.set('Compartir cancelado.');
      }
      return;
    }
    await this.copyLink();
    this.shareMessage.set('Enlace copiado. Ábrelo en TikTok o la app que quieras.');
  }

  onImgError(event: Event) {
    (event.target as HTMLImageElement).style.display = 'none';
  }
}
