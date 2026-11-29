import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { CartService } from '../../services/cart.service';
import { AppStateService } from '../../services/app-state';
import { IconService } from '../../services/icon.service';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './header.html',
  styleUrl: './header.scss',
})
export class Header {
  auth = inject(AuthService);
  cart = inject(CartService);
  private state = inject(AppStateService);
  private icons = inject(IconService);

  theme = this.state.theme;

  get searchQuery() {
    return this.state.searchQuery();
  }

  set searchQuery(value: string) {
    this.state.searchQuery.set(value);
  }

  onSearch() {
    this.state.setSearch(this.searchQuery);
  }

  navigate(section: string) {
    this.state.navigateTo(section);
  }

  toggleTheme() {
    this.state.toggleTheme();
  }

  icon(name: string) {
    return this.icons.get(name);
  }
}
