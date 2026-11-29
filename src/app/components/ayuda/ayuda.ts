import { Component, inject, OnDestroy, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api';
import { AuthService } from '../../services/auth.service';
import { AppStateService } from '../../services/app-state';
import { ChatMessage } from '../../models/types';

@Component({
  selector: 'app-ayuda',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './ayuda.html',
  styleUrl: './ayuda.scss',
})
export class Ayuda implements OnDestroy {
  private api = inject(ApiService);
  private state = inject(AppStateService);
  auth = inject(AuthService);

  expandedFaq = signal<number | null>(null);
  chatOpen = signal(false);
  chatLoading = signal(false);
  chatSending = signal(false);
  messages = signal<ChatMessage[]>([]);
  messageText = '';
  replyDrafts = signal<Record<string, string>>({});
  private timer?: number;

  get isAdmin(): boolean {
    return this.auth.currentUser()?.role === 'ADMIN';
  }

  get canSend(): boolean {
    const role = this.auth.currentUser()?.role;
    return role === 'CLIENTE' || role === 'VENDEDOR';
  }

  toggleFaq(index: number) {
    this.expandedFaq.set(this.expandedFaq() === index ? null : index);
  }

  openChat() {
    const next = !this.chatOpen();
    this.chatOpen.set(next);
    if (next) {
      this.loadMessages();
      this.timer = window.setInterval(() => this.loadMessages(true), 5000);
    } else if (this.timer) {
      clearInterval(this.timer);
      this.timer = undefined;
    }
  }

  private loadMessages(silent = false) {
    if (!silent) this.chatLoading.set(true);
    this.api.getChatMessages().subscribe({
      next: (response) => {
        this.messages.set(response.messages || []);
        this.chatLoading.set(false);
        if (this.isAdmin) {
          this.state.chatUnanswered.set(this.messages().filter(message => !message.reply).length);
        }
      },
      error: () => this.chatLoading.set(false)
    });
  }

  sendMessage() {
    const text = this.messageText.trim();
    if (!text || !this.canSend) return;

    this.chatSending.set(true);
    this.api.sendChatMessage(text).subscribe({
      next: () => {
        this.messageText = '';
        this.chatSending.set(false);
        this.loadMessages(true);
      },
      error: () => this.chatSending.set(false)
    });
  }

  setReply(id: string, value: string) {
    this.replyDrafts.update(drafts => ({ ...drafts, [id]: value }));
  }

  reply(message: ChatMessage) {
    const text = (this.replyDrafts()[message.id] || '').trim();
    if (!text || !this.isAdmin) return;

    this.api.replyChatMessage(message.id, text).subscribe({
      next: () => {
        this.replyDrafts.update(drafts => {
          const next = { ...drafts };
          delete next[message.id];
          return next;
        });
        this.loadMessages(true);
      },
      error: () => {}
    });
  }

  ngOnDestroy() {
    if (this.timer) clearInterval(this.timer);
  }
}
