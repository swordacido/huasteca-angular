import { provideHttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { describe, expect, it } from 'vitest';
import { environment } from '../environments/environment';
import { App } from './app';

describe('configuración', () => {
  it('usa la API local en desarrollo', () => {
    expect(environment.apiUrl).toBe('/api/v1');
  });
});

describe('App', () => {
  it('se crea correctamente', async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter([]), provideHttpClient()],
    }).compileComponents();

    const fixture = TestBed.createComponent(App);
    expect(fixture.componentInstance).toBeTruthy();
  });
});
