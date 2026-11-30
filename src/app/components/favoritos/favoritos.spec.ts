import { provideHttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { describe, expect, it } from 'vitest';
import { Favoritos } from './favoritos';

describe('Favoritos', () => {
  it('muestra el corazón solo después del doble clic', async () => {
    await TestBed.configureTestingModule({
      imports: [Favoritos],
      providers: [provideRouter([]), provideHttpClient()],
    }).compileComponents();

    const fixture = TestBed.createComponent(Favoritos);
    const component = fixture.componentInstance;

    expect(component.isRevealed('producto-1')).toBe(false);
    component.onHeartClick('producto-1', new MouseEvent('click'));
    expect(component.isRevealed('producto-1')).toBe(false);
    component.revealHeart('producto-1', new MouseEvent('dblclick'));
    expect(component.isRevealed('producto-1')).toBe(true);
  });
});
