import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AppStateService } from '../../services/app-state';

@Component({
  selector: 'app-footer',
  standalone: true,
  templateUrl: './footer.html',
  styleUrl: './footer.scss',
})
export class Footer {
  private state = inject(AppStateService);

  go(section: string) {
    this.state.navigateTo(section);
  }

  backToTop() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}
