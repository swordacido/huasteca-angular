import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ChatPanel } from '../chat/chat-panel';

@Component({
  selector: 'app-ayuda',
  standalone: true,
  imports: [CommonModule, ChatPanel],
  templateUrl: './ayuda.html',
  styleUrl: './ayuda.scss',
})
export class Ayuda {
  expandedFaq = signal<number | null>(null);
  chatOpen = signal(false);

  toggleFaq(index: number) {
    this.expandedFaq.set(this.expandedFaq() === index ? null : index);
  }

  openChat() {
    this.chatOpen.set(!this.chatOpen());
    if (this.chatOpen()) setTimeout(() => document.querySelector('.support-chat')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50);
  }
}
