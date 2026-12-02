import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { tap, catchError, map, finalize, shareReplay } from 'rxjs/operators';
import { environment } from '../../environments/environment';

export interface User {
  id: string;
  email: string;
  name: string;
  picture_url?: string;
  ubicacion?: string;
  role: 'ADMIN' | 'VENDEDOR' | 'CLIENTE';
  created_at?: string;
  totp_enabled?: boolean;
}

export interface AuthResponse {
  token?: string;
  access_token?: string;
  refresh_token?: string;
  token_type?: string;
  expires_in?: number;
  user?: User;
  requires_2fa?: boolean;
  challenge_token?: string;
  error?: string;
  code?: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly API_URL = environment.apiUrl;
  private readonly GOOGLE_CLIENT_ID = '115265766797-ui4mvgcbub7cj61oo5s1js6ijhj6vlna.apps.googleusercontent.com';
  private readonly REDIRECT_URI = `${window.location.origin}/auth/callback`;

  private _currentUser = signal<User | null>(null);
  private _isAuthenticated = signal(false);
  private _refreshing: Observable<string | null> | null = null;
  showAccountMenu = false;
  pendingChallenge = signal<string | null>(sessionStorage.getItem('huasteca_2fa_challenge'));

  get currentUser() { return this._currentUser.asReadonly(); }
  get isAuthenticated() { return this._isAuthenticated.asReadonly(); }

  constructor(private http: HttpClient) {
    this.checkStoredAuth();
  }

  private checkStoredAuth() {
    const stored = localStorage.getItem('huasteca_user');
    const token = localStorage.getItem('huasteca_token');
    if (stored && token) {
      try {
        this._currentUser.set(JSON.parse(stored));
        this._isAuthenticated.set(true);
      } catch {
        this.clearLocalAuth();
      }
    }
  }

  loginWithGoogle(): void {
    const state = Array.from(
      window.crypto.getRandomValues(new Uint8Array(32)),
      byte => byte.toString(16).padStart(2, '0')
    ).join('');
    sessionStorage.setItem('oauth_state', state);
    const params = new URLSearchParams({
      client_id: this.GOOGLE_CLIENT_ID,
      redirect_uri: this.REDIRECT_URI,
      response_type: 'token',
      scope: 'email profile openid',
      state,
      prompt: 'select_account'
    });
    window.location.href = `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
  }

  handleGoogleCallback(accessToken: string, state: string): Observable<AuthResponse> {
    const savedState = sessionStorage.getItem('oauth_state');
    if (state !== savedState) return throwError(() => new Error('Invalid state parameter'));
    return this.googleAuth(accessToken).pipe(
      tap(() => sessionStorage.removeItem('oauth_state')),
      catchError(err => { sessionStorage.removeItem('oauth_state'); return throwError(() => err); })
    );
  }

  googleAuth(accessToken: string): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.API_URL}/auth/google`, { access_token: accessToken }).pipe(
      tap((res) => this.handleAuthResponse(res)),
      catchError(err => throwError(() => err))
    );
  }

  register(name: string, email: string, password: string): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.API_URL}/auth/register`, { name, email, password }).pipe(
      tap((res) => this.handleAuthResponse(res)),
      catchError(err => throwError(() => err))
    );
  }

  login(email: string, password: string): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.API_URL}/auth/login`, { email, password }).pipe(
      tap((res) => this.handleAuthResponse(res)),
      catchError(err => throwError(() => err))
    );
  }

  verify2FA(challengeToken: string, code: string, recoveryCode = ''): Observable<AuthResponse> {
    const body: any = { challenge_token: challengeToken };
    if (recoveryCode) body.recovery_code = recoveryCode; else body.code = code;
    return this.http.post<AuthResponse>(`${this.API_URL}/auth/2fa/verify`, body).pipe(
      tap(res => { this.pendingChallenge.set(null); sessionStorage.removeItem('huasteca_2fa_challenge'); this.handleAuthResponse(res); }),
      catchError(err => throwError(() => err))
    );
  }

  private handleAuthResponse(res: AuthResponse) {
    if (res.requires_2fa && res.challenge_token) {
      this.pendingChallenge.set(res.challenge_token);
      sessionStorage.setItem('huasteca_2fa_challenge', res.challenge_token);
      return;
    }
    const token = res.access_token || res.token;
    if (token && res.user) this.saveAuth(token, res.user, res.refresh_token);
  }

  private saveAuth(token: string, user: User, refreshToken?: string) {
    this._currentUser.set(user);
    this._isAuthenticated.set(true);
    localStorage.setItem('huasteca_user', JSON.stringify(user));
    localStorage.setItem('huasteca_token', token);
    if (refreshToken) localStorage.setItem('huasteca_refresh', refreshToken);
    else localStorage.removeItem('huasteca_refresh');
  }

  refreshToken(): Observable<string | null> {
    if (this._refreshing) return this._refreshing;
    const refreshToken = localStorage.getItem('huasteca_refresh');
    if (!refreshToken) return throwError(() => new Error('No refresh token'));
    this._refreshing = this.http.post<AuthResponse>(`${this.API_URL}/auth/refresh`, { refresh_token: refreshToken }).pipe(
      map(res => {
        const token = res.access_token || res.token || null;
        if (token) localStorage.setItem('huasteca_token', token);
        if (res.refresh_token) localStorage.setItem('huasteca_refresh', res.refresh_token);
        return token;
      }),
      catchError(err => {
        this.clearLocalAuth();
        return throwError(() => err);
      }),
      finalize(() => { this._refreshing = null; }),
      shareReplay({ bufferSize: 1, refCount: false })
    );
    return this._refreshing;
  }

  getCurrentUser(): Observable<User> {
    return this.http.get<{ user: User }>(`${this.API_URL}/me`).pipe(map(r => r.user));
  }

  updateUser(user: User): void {
    this._currentUser.set(user);
    localStorage.setItem('huasteca_user', JSON.stringify(user));
  }

  logout(server = true): void {
    const token = this.getToken();
    if (server && token) {
      this.http.post(`${this.API_URL}/auth/logout`, {}).subscribe({ error: () => {} });
    }
    this.clearLocalAuth();
  }

  logoutAll(): void {
    this.http.post(`${this.API_URL}/auth/logout-all`, {}).subscribe({ error: () => {} });
    this.clearLocalAuth();
  }

  clearLocalAuth(): void {
    this._currentUser.set(null);
    this._isAuthenticated.set(false);
    this.pendingChallenge.set(null);
    localStorage.removeItem('huasteca_user');
    localStorage.removeItem('huasteca_token');
    localStorage.removeItem('huasteca_refresh');
    sessionStorage.removeItem('huasteca_2fa_challenge');
  }

  getToken(): string | null { return localStorage.getItem('huasteca_token'); }
  getRefreshToken(): string | null { return localStorage.getItem('huasteca_refresh'); }
}
