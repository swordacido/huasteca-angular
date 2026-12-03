import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { firstValueFrom } from 'rxjs';
import { CartService, CartItem } from '../../services/cart.service';
import { ApiService } from '../../services/api';
import { ConsentCheckboxes } from '../legal/consent-checkboxes';
import { AuthService } from '../../services/auth.service';
import { AppStateService } from '../../services/app-state';

@Component({
  selector: 'app-carrito',
  standalone: true,
  imports: [CommonModule, FormsModule, ConsentCheckboxes],
  templateUrl: './carrito.html',
  styleUrl: './carrito.scss',
})
export class Carrito {
  cart = inject(CartService);
  api = inject(ApiService);
  auth = inject(AuthService);
  state = inject(AppStateService);

  loading = signal(false);
  message = signal('');
  showMessage = signal(false);
  checkoutSuccess = signal(false);
  createdOrderNumber = signal('');
  shippingAddress = this.auth.currentUser()?.ubicacion || '';
  notes = '';
  acceptTerms = false;
  acceptPrivacy = false;
  paymentMethod = 'PENDIENTE';

  getItems(): CartItem[] { return this.cart.items(); }
  getTotal(): number { return this.cart.totalPrice(); }
  getTotalItems(): number { return this.cart.totalItems(); }
  useMyLocation() { this.shippingAddress = this.auth.currentUser()?.ubicacion || ''; }
  removeItem(productId: string) { this.cart.removeItem(productId); }
  updateCantidad(productId: string, delta: number) {
    const item = this.cart.items().find(i => i.product.id === productId);
    if (item) {
      const newCantidad = item.cantidad + delta;
      if (newCantidad > 0 && newCantidad <= (item.product.stock || 9999)) this.cart.updateCantidad(productId, newCantidad);
    }
  }

  async checkout() {
    if (!this.auth.isAuthenticated()) { this.state.navigateTo('login'); return; }
    const items = this.cart.items();
    if (items.length === 0) { this.message.set('Tu carrito está vacío'); this.showMessage.set(true); return; }

    this.loading.set(true); this.message.set(''); this.showMessage.set(false); this.checkoutSuccess.set(false);
    try {
      const res = await firstValueFrom(this.api.createOrder({
        items: items.map(i => ({ producto_id: i.product.id, cantidad: i.cantidad })),
        payment_method: this.paymentMethod,
        shipping_address: this.shippingAddress.trim(),
        notes: this.notes.trim()
      }));
      this.cart.clearCart();
      this.createdOrderNumber.set(res.order?.order_number || '');
      this.message.set(`¡Pedido creado! ${res.order?.order_number ? 'Folio: ' + res.order.order_number : ''}`.trim());
      this.showMessage.set(true);
      this.checkoutSuccess.set(true);
      this.shippingAddress = ''; this.notes = '';
    } catch (error: any) {
      this.message.set(error?.error?.error || 'Error al procesar la compra');
      this.showMessage.set(true);
    }
    this.loading.set(false);
  }

  closeMessage() {
    this.showMessage.set(false);
    if (this.checkoutSuccess()) {
      this.checkoutSuccess.set(false);
      this.state.navigateTo('perfil');
    }
  }

  onImgError(event: Event) { (event.target as HTMLImageElement).style.display = 'none'; }
}
