import { Injectable, signal, inject } from '@angular/core';
import { Router } from '@angular/router';

@Injectable({
  providedIn: 'root'
})
export class AppStateService {
  private router = inject(Router);

  theme = signal<'light' | 'dark'>(this.readTheme());

  currentSection = signal<string>('inicio');
  searchQuery = signal<string>('');
  sidebarOpen = signal<boolean>(false);
  modalOpen = signal<boolean>(false);
  modalTitle = signal<string>('');
  modalMessage = signal<string>('');
  modalPrice = signal<number | null>(null);
  chatUnanswered = signal<number>(0);

  constructor() {
    this.applyTheme();
  }

  toggleTheme() {
    const next = this.theme() === 'dark' ? 'light' : 'dark';
    this.theme.set(next);
    try {
      localStorage.setItem('huasteca_theme', next);
    } catch {}
    this.applyTheme();
  }

  private readTheme(): 'light' | 'dark' {
    try {
      const saved = localStorage.getItem('huasteca_theme');
      if (saved === 'light' || saved === 'dark') return saved;
    } catch {}
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }

  private applyTheme() {
    document.documentElement.dataset['theme'] = this.theme();
  }

  navigateTo(section: string) {
    this.currentSection.set(section);
    this.router.navigate([section]);
    this.closeSidebar();
    window.scrollTo(0, 0);
  }

  setSearch(query: string) {
    this.searchQuery.set(query.trim());
    this.navigateTo('inicio');
  }

  toggleSidebar() {
    this.sidebarOpen.update(v => !v);
  }

  openSidebar() {
    this.sidebarOpen.set(true);
  }

  closeSidebar() {
    this.sidebarOpen.set(false);
  }

  openModal(message: string) {
    this.modalTitle.set('Información');
    this.modalMessage.set(message);
    this.modalPrice.set(null);
    this.modalOpen.set(true);
  }

  openProductModal(title: string, description: string, price: number) {
    this.modalTitle.set(title);
    this.modalMessage.set(description);
    this.modalPrice.set(price);
    this.modalOpen.set(true);
  }

  closeModal() {
    this.modalOpen.set(false);
  }
}