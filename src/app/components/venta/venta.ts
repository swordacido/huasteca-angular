import { Component, inject, OnInit, signal } from '@angular/core';
import { ApiService } from '../../services/api';
import { AppStateService } from '../../services/app-state';

@Component({
  selector: 'app-venta',
  standalone: true,
  templateUrl: './venta.html',
  styleUrl: './venta.scss',
})
export class Venta implements OnInit {
  private state = inject(AppStateService);
  private api = inject(ApiService);

  totalProductos = signal(0);

  ngOnInit() {
    this.api.getProducts({ page: 1, limit: 1 }).subscribe({
      next: (res) => this.totalProductos.set(Number(res.total) || 0),
      error: () => this.totalProductos.set(0),
    });
  }

  startSelling() {
    this.state.navigateTo('vender');
  }

  goToAyuda() {
    this.state.navigateTo('ayuda');
  }
}
