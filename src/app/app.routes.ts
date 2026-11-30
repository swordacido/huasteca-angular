import { Routes, CanActivateFn } from '@angular/router';
import { Productos } from './components/productos/productos';
import { ProductoDetalle } from './components/producto-detalle/producto-detalle';
import { Favoritos } from './components/favoritos/favoritos';
import { Auth } from './components/auth/auth';
import { Perfil } from './components/perfil/perfil';
import { Ayuda } from './components/ayuda/ayuda';
import { Venta } from './components/venta/venta';
import { Admin } from './components/admin/admin';
import { Carrito } from './components/carrito/carrito';
import { Seller } from './components/seller/seller';
import { roleGuard } from './guards/role.guard';

export const routes: Routes = [
  { path: '', redirectTo: 'inicio', pathMatch: 'full' },
  { path: 'inicio', component: Productos },
  { path: 'producto/:id', component: ProductoDetalle },
  { path: 'favoritos', component: Favoritos },
  { path: 'login', component: Auth },
  { path: 'auth/callback', component: Auth },
  { path: 'perfil', component: Perfil },
  { path: 'ayuda', component: Ayuda },
  { path: 'venta', component: Venta, canActivate: [roleGuard], data: { roles: ['VENDEDOR', 'ADMIN'] } },
  { path: 'admin', component: Admin, canActivate: [roleGuard], data: { roles: ['ADMIN'] } },
  {
    path: 'vender',
    component: Seller,
    canActivate: [roleGuard],
    data: { roles: ['VENDEDOR', 'ADMIN'] }
  },
  { path: 'seller', redirectTo: 'vender', pathMatch: 'full' },
  { path: 'carrito', component: Carrito },
  { path: '**', redirectTo: 'inicio' },
];