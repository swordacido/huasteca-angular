import { Injectable, inject, signal } from '@angular/core';
import { ApiService } from './api';
import { AuthService } from './auth.service';
import { Conversation, ChatMessage } from '../models/types';

@Injectable({ providedIn: 'root' })
export class ChatService {
  private api = inject(ApiService);
  private auth = inject(AuthService);

  conversations = signal<Conversation[]>([]);
  activeConversation = signal<Conversation | null>(null);
  messages = signal<ChatMessage[]>([]);
  loading = signal(false);
  sending = signal(false);
  unread = signal(0);

  refreshUnread() {
    if (!this.auth.isAuthenticated()) { this.unread.set(0); return; }
    this.api.getChatUnreadCount().subscribe({
      next: (r) => this.unread.set(r.unread_messages || r.unread_conversations || 0),
      error: () => {}
    });
  }

  loadConversations(selectFirst = false) {
    if (!this.auth.isAuthenticated()) return;
    this.loading.set(true);
    this.api.getConversations({ page: 1, limit: 50 }).subscribe({
      next: (res) => {
        const list = res.conversations || res.items || [];
        this.conversations.set(list);
        this.loading.set(false);
        if (selectFirst && list.length && !this.activeConversation()) {
          this.openConversation(list[0]);
        } else if (this.activeConversation()) {
          const updated = list.find(c => c.id === this.activeConversation()!.id);
          if (updated) this.activeConversation.set(updated);
        }
      },
      error: () => this.loading.set(false)
    });
  }

  openConversation(conv: Conversation) {
    this.activeConversation.set(conv);
    this.loadMessages(conv.id);
    this.api.markConversationRead(conv.id).subscribe({ next: () => this.refreshUnread(), error: () => {} });
  }

  loadMessages(conversationId: string, silent = false) {
    if (!silent) this.loading.set(true);
    this.api.getConversationMessages(conversationId, { page: 1, limit: 200 }).subscribe({
      next: (res) => {
        this.messages.set(res.messages || res.items || []);
        if (res.conversation) this.activeConversation.set(res.conversation);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }

  sendMessage(text: string) {
    const conv = this.activeConversation();
    const clean = text.trim();
    if (!clean) return;

    this.sending.set(true);
    const done = () => { this.sending.set(false); this.refreshUnread(); this.loadConversations(); };

    if (conv) {
      this.api.sendConversationMessage(conv.id, clean).subscribe({
        next: () => { this.loadMessages(conv.id, true); done(); },
        error: () => this.sending.set(false)
      });
      return;
    }

    // non-admin without conversation: create one
    const role = this.auth.currentUser()?.role;
    if (role === 'ADMIN') { this.sending.set(false); return; }
    this.api.createConversation({ subject: 'Soporte', text: clean }).subscribe({
      next: (res) => {
        this.activeConversation.set(res.conversation);
        this.loadConversations();
        this.loadMessages(res.conversation.id, true);
        done();
      },
      error: () => this.sending.set(false)
    });
  }

  startOrSend(text: string) { this.sendMessage(text); }
}
