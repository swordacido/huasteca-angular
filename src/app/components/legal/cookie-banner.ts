import { Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-cookie-banner',
  standalone: true,
  imports: [RouterLink],
  template: `
    @if (visible()) {
      <div class="cookie-banner">
        <p>Usamos cookies necesarias para que Huasteca funcione y almacenamiento local para sesión/carrito. Puedes aceptar o rechazar cookies opcionales. <a routerLink="/cookies">Política de Cookies</a></p>
        <div class="cookie-actions">
          <button class="btn-secondary" (click)="reject()">Rechazar opcionales</button>
          <button class="btn-primary" (click)="accept()">Aceptar</button>
        </div>
      </div>
    }
  `,
  styles:[`
    .cookie-banner{position:fixed;left:16px;right:16px;bottom:16px;z-index:5000;background:var(--blanco,#fff);color:var(--cafe-oscuro,#3b2a1d);border:1px solid var(--borde-suave,#ddd);box-shadow:0 10px 30px rgba(0,0,0,.2);border-radius:8px;padding:14px 16px;display:flex;gap:12px;align-items:center;justify-content:space-between}
    .cookie-banner p{margin:0;line-height:1.4;font-size:.92rem} .cookie-banner a{color:var(--terracota,#d0702b);font-weight:600}
    .cookie-actions{display:flex;gap:8px;flex-shrink:0}
    @media(max-width:800px){.cookie-banner{flex-direction:column;align-items:stretch}}
  `]
})
export class CookieBanner {
  visible = signal(!localStorage.getItem('huasteca_cookie_consent'));
  accept() { localStorage.setItem('huasteca_cookie_consent', 'accepted'); this.visible.set(false); }
  reject() { localStorage.setItem('huasteca_cookie_consent', 'rejected'); this.visible.set(false); }
}
