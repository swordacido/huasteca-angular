import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import { AppStateService } from '../../services/app-state';
import { AuthService } from '../../services/auth.service';
import { ApiService } from '../../services/api';

@Component({
  selector: 'app-nav-sub',
  standalone: true,
  templateUrl: './nav-sub.html',
  styleUrl: './nav-sub.scss',
})
export class NavSub implements OnInit, OnDestroy {
  state = inject(AppStateService);
  auth = inject(AuthService);
  private api = inject(ApiService);
  private timer?: number;

  get canSell(): boolean {
    const role = this.auth.currentUser()?.role;
    return role === 'ADMIN' || role === 'VENDEDOR';
  }

  get isAdmin(): boolean {
    return this.auth.currentUser()?.role === 'ADMIN';
  }

  ngOnInit() {
    this.refreshUnanswered();
    this.timer = window.setInterval(() => this.refreshUnanswered(), 8000);
  }

  ngOnDestroy() {
    if (this.timer) clearInterval(this.timer);
  }

  private refreshUnanswered() {
    if (!this.isAdmin) {
      this.state.chatUnanswered.set(0);
      return;
    }

    this.api.getChatMessages().subscribe({
      next: (response) => {
        this.state.chatUnanswered.set((response.messages || []).filter(message => !message.reply).length);
      },
      error: () => {}
    });
  }

  navigate(section: string) {
    this.state.navigateTo(section);
  }

  openMenu() {
    this.state.openSidebar();
  }
}
