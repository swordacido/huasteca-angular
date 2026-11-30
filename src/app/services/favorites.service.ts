import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class FavoritesService {
  private readonly STORAGE_KEY = 'huasteca_favoritos';
  private _ids = signal<string[]>(this.load());

  ids = this._ids.asReadonly();

  isFavorite(id: string): boolean {
    return this._ids().includes(id);
  }

  toggle(id: string): boolean {
    const ids = this._ids();
    const next = ids.includes(id) ? ids.filter(item => item !== id) : [...ids, id];
    this._ids.set(next);
    this.save(next);
    return next.includes(id);
  }

  remove(id: string) {
    this._ids.set(this._ids().filter(item => item !== id));
    this.save(this._ids());
  }

  clear() {
    this._ids.set([]);
    this.save([]);
  }

  private load(): string[] {
    try {
      const stored = localStorage.getItem(this.STORAGE_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  }

  private save(ids: string[]) {
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(ids));
  }
}
