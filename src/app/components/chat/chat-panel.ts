import { Component, OnDestroy, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ChatService } from '../../services/chat.service';
import { AuthService } from '../../services/auth.service';
import { Conversation } from '../../models/types';

@Component({
  selector: 'app-chat-panel',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="chat-shell" [class.admin]="isAdmin">
      @if (isAdmin) {
        <aside class="conv-list">
          <div class="conv-head"><h3>Conversaciones</h3><button type="button" (click)="reload()"><svg class="material-icon"><use href="#refresh"/></svg></button></div>
          @for (c of chat.conversations(); track c.id) {
            <button type="button" class="conv-item" [class.active]="chat.activeConversation()?.id===c.id" (click)="open(c)">
              <div class="conv-top"><strong>{{ c.customer_name }}</strong><span class="role">{{ c.customer_role }}</span></div>
              <div class="conv-sub">{{ c.last_message || 'Sin mensajes' }}</div>
              <div class="conv-meta"><span [class]="'st '+c.status.toLowerCase()">{{ c.status }}</span>@if(c.unread_by_admin>0){<b class="unread">{{ c.unread_by_admin }}</b>}</div>
            </button>
          } @empty { <p class="empty">No hay conversaciones.</p> }
        </aside>
      }
      <section class="conv-main">
        <div class="conv-main-head">
          <div>
            <strong>{{ chat.activeConversation()?.customer_name || (isAdmin ? 'Selecciona una conversación' : 'Soporte Huasteca') }}</strong>
            <div class="sub">{{ chat.activeConversation()?.subject || 'Atención y seguimiento' }}</div>
          </div>
          @if (chat.activeConversation()) { <span [class]="'st '+(chat.activeConversation()!.status.toLowerCase())">{{ chat.activeConversation()!.status }}</span> }
        </div>
        <div class="messages">
          @if (chat.loading()) { <p class="empty">Cargando...</p> }
          @for (m of chat.messages(); track m.id) {
            <div class="msg" [class.mine]="isMine(m.sender_role)">
              <div class="meta">{{ m.sender_name }} · {{ m.sender_role }} · {{ m.created_at | date:'short' }}</div>
              <div class="bubble">{{ m.text }}</div>
            </div>
          } @empty { @if(!chat.loading()){ <p class="empty">Aún no hay mensajes. Escribe para iniciar el hilo.</p> } }
        </div>
        @if (canSend) {
          <div class="composer">
            <input type="text" [(ngModel)]="draft" placeholder="Escribe tu mensaje..." (keyup.enter)="send()" [disabled]="chat.sending()">
            <button type="button" (click)="send()" [disabled]="chat.sending() || !draft.trim()">Enviar</button>
          </div>
        } @else if (isAdmin) {
          <p class="empty">Selecciona una conversación para responder.</p>
        }
      </section>
    </div>
  `,
  styles: [`
    .chat-shell{display:grid;grid-template-columns:1fr;gap:12px;min-height:420px}
    .chat-shell.admin{grid-template-columns:280px 1fr}
    .conv-list,.conv-main{background:var(--card-bg,#fff);border:1px solid var(--borde-suave,#ddd);border-radius:12px;overflow:hidden}
    .conv-head,.conv-main-head{display:flex;justify-content:space-between;align-items:center;padding:12px 14px;border-bottom:1px solid var(--borde-suave,#eee);gap:10px}
    .conv-head h3{margin:0;font-size:1rem}
    .conv-head button{border:0;background:var(--superficie-suave,#eee);border-radius:8px;padding:4px 10px}
    .conv-item{width:100%;text-align:left;padding:12px 14px;border:0;border-bottom:1px solid var(--borde-suave,#eee);background:transparent}
    .conv-item.active{background:rgba(255,153,0,.12)}
    .conv-top{display:flex;justify-content:space-between;gap:8px}
    .conv-sub{font-size:.82rem;color:var(--texto-suave,#666);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin:4px 0}
    .conv-meta{display:flex;justify-content:space-between;align-items:center}
    .role,.sub{font-size:.75rem;color:var(--texto-suave,#777)}
    .st{font-size:.72rem;padding:2px 8px;border-radius:999px;background:var(--superficie-suave,#eee)}
    .st.abierto{background:#ffe7c2;color:#8a4b00}.st.pendiente{background:#dff3ff;color:#005f8a}.st.resuelto{background:#def3de;color:#1e6b1e}
    .unread{background:#d84315;color:#fff;border-radius:999px;padding:1px 7px;font-size:.72rem}
    .messages{padding:14px;height:360px;overflow:auto;display:flex;flex-direction:column;gap:10px;background:var(--fondo,#faf8f4)}
    .msg{display:flex;flex-direction:column;align-items:flex-start;max-width:85%}
    .msg.mine{align-self:flex-end;align-items:flex-end}
    .meta{font-size:.72rem;color:var(--texto-suave,#777);margin-bottom:2px}
    .bubble{background:#efe7dc;padding:10px 12px;border-radius:12px;white-space:pre-wrap;word-break:break-word}
    .msg.mine .bubble{background:#ff9900;color:#fff}
    .composer{display:flex;gap:8px;padding:12px;border-top:1px solid #eee}
    .composer input{flex:1;min-width:0;padding:10px;border:1px solid var(--borde-suave,#ddd);border-radius:8px}
    .composer button{background:var(--terracota,#8b5e3c);color:#fff;border:0;border-radius:8px;padding:0 14px}
    .empty{padding:16px;color:var(--texto-suave,#777);margin:0}
    @media (max-width: 900px){.chat-shell.admin{grid-template-columns:1fr}.conv-list{max-height:220px;overflow:auto}.messages{height:320px}}
    :host-context([data-theme='dark']) .conv-list,:host-context([data-theme='dark']) .conv-main{background:#352a20;border-color:#5a4634;color:#efe0cc}
    :host-context([data-theme='dark']) .messages{background:#2a2119}
    :host-context([data-theme='dark']) .bubble{background:#3d3126;color:#efe0cc}
    :host-context([data-theme='dark']) .conv-item{border-bottom-color:#5a4634;color:#efe0cc}
    :host-context([data-theme='dark']) .composer input{background:#3d3126;color:#efe0cc;border-color:#5a4836}
  `]
})
export class ChatPanel implements OnInit, OnDestroy {
  chat = inject(ChatService);
  auth = inject(AuthService);
  draft = '';
  private timer?: number;

  get isAdmin() { return this.auth.currentUser()?.role === 'ADMIN'; }
  get canSend() { return !!this.auth.currentUser() && (!!this.chat.activeConversation() || !this.isAdmin); }
  isMine(role: string) { return role === this.auth.currentUser()?.role; }

  ngOnInit() {
    this.chat.loadConversations(this.isAdmin);
    this.chat.refreshUnread();
    this.timer = window.setInterval(() => {
      this.chat.refreshUnread();
      this.chat.loadConversations();
      const conv = this.chat.activeConversation();
      if (conv) this.chat.loadMessages(conv.id, true);
    }, 6000);
  }
  ngOnDestroy() { if (this.timer) clearInterval(this.timer); }
  open(c: Conversation) { this.chat.openConversation(c); }
  reload() { this.chat.loadConversations(true); }
  send() {
    const text = this.draft.trim();
    if (!text) return;
    this.chat.sendMessage(text);
    this.draft = '';
  }
}
