import { Component, inject, Input, OnChanges, OnDestroy, SimpleChanges } from '@angular/core';
import { AppStateService } from '../../services/app-state';

@Component({
  selector: 'app-modal',
  standalone: true,
  templateUrl: './modal.html',
  styleUrl: './modal.scss',
})
export class Modal implements OnChanges, OnDestroy {
  private state = inject(AppStateService);
  private timer?: ReturnType<typeof setTimeout>;

  @Input() isOpen = false;
  @Input() title = '';
  @Input() message = '';
  @Input() price: number | null = null;

  ngOnChanges(changes: SimpleChanges) {
    if (!changes['isOpen']) return;
    if (this.timer) clearTimeout(this.timer);
    if (this.isOpen) this.timer = setTimeout(() => this.close(), 4500);
  }

  ngOnDestroy() {
    if (this.timer) clearTimeout(this.timer);
  }

  close() {
    this.state.closeModal();
  }
}
