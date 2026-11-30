import { Component, OnDestroy, OnInit, inject } from '@angular/core';
import { AppStateService } from '../../services/app-state';
import { AuthService } from '../../services/auth.service';
import { ChatService } from '../../services/chat.service';

@Component({
  selector: 'app-nav-sub',
  standalone: true,
  templateUrl: './nav-sub.html',
  styleUrl: './nav-sub.scss',
})
export class NavSub implements OnInit, OnDestroy {
  state = inject(AppStateService);
  auth = inject(AuthService);
  chat = inject(ChatService);
  private timer?: number;

  get canSell(): boolean { const role = this.auth.currentUser()?.role; return role === 'ADMIN' || role === 'VENDEDOR'; }
  get isAdmin(): boolean { return this.auth.currentUser()?.role === 'ADMIN'; }

  ngOnInit() { this.chat.refreshUnread(); this.timer = window.setInterval(() => this.chat.refreshUnread(), 10000); }
  ngOnDestroy() { if (this.timer) clearInterval(this.timer); }
  navigate(section: string) { this.state.navigateTo(section); }
  openMenu() { this.state.openSidebar(); }
}
