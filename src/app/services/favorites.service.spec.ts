import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { FavoritesService } from './favorites.service';

describe('FavoritesService', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
  });

  it('guarda y alterna favoritos en localStorage', () => {
    const service = TestBed.inject(FavoritesService);
    expect(service.toggle('producto-1')).toBe(true);
    expect(service.isFavorite('producto-1')).toBe(true);
    expect(JSON.parse(localStorage.getItem('huasteca_favoritos') || '[]')).toEqual(['producto-1']);
    expect(service.toggle('producto-1')).toBe(false);
    expect(service.isFavorite('producto-1')).toBe(false);
  });
});
