import { Component, inject } from '@angular/core';
import { AppStateService } from '../../services/app-state';

@Component({
  selector: 'app-venta',
  standalone: true,
  templateUrl: './venta.html',
  styleUrl: './venta.scss',
})
export class Venta {
  private state = inject(AppStateService);

  startSelling() {
    this.state.navigateTo('vender');
  }
}