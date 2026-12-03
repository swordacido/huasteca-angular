import { CommonModule } from '@angular/common';
import { Component, inject, signal, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { ConsentCheckboxes } from '../legal/consent-checkboxes';
import { AppStateService } from '../../services/app-state';

@Component({
  selector: 'app-auth',
  standalone: true,
  imports: [CommonModule, FormsModule, ConsentCheckboxes],
  templateUrl: './auth.html',
  styleUrl: './auth.scss',
})
export class Auth implements OnInit {
  auth = inject(AuthService);
  private state = inject(AppStateService);
  private route = inject(ActivatedRoute);

  mode = signal<'login' | 'register'>('login');
  email = signal('');
  password = signal('');
  name = signal('');
  error = signal('');
  info = signal('');
  loading = signal(false);
  twoFaCode = signal('');
  recoveryCode = signal('');
  useRecovery = signal(false);
  firstVisit = signal(!localStorage.getItem('huasteca_seen'));
  acceptTerms = signal(false);
  acceptPrivacy = signal(false);

  ngOnInit() {
    if (this.firstVisit()) this.mode.set('register');
    this.route.queryParams.subscribe(p => {
      if (p['reason'] === 'banned') this.error.set('Tu cuenta está baneada o deshabilitada. Contacta al administrador.');
    });
    const fragment = window.location.hash.substring(1);
    if (fragment) {
      const params = new URLSearchParams(fragment);
      const accessToken = params.get('access_token');
      const state = params.get('state');
      if (accessToken && state) {
        this.handleGoogleCallback(accessToken, state);
        window.history.replaceState({}, document.title, window.location.pathname);
      }
    }
  }

  setMode(mode: 'login' | 'register') { this.mode.set(mode); this.error.set(''); this.info.set(''); }
  loginWithGoogle() { this.error.set(''); this.auth.loginWithGoogle(); }
  private markSeen() { localStorage.setItem('huasteca_seen', '1'); this.firstVisit.set(false); }
  navigateToInicio() { this.markSeen(); this.state.navigateTo('inicio'); }
  navigateToPerfil() { this.state.navigateTo('perfil'); }
  logout() { this.auth.logout(true); this.state.navigateTo('login'); }
  logoutAll() { this.auth.logoutAll(); this.state.navigateTo('login'); }

  submitPasswordAuth() {
    this.error.set(''); this.info.set('');
    const email = this.email().trim().toLowerCase();
    const password = this.password();
    const name = this.name().trim();
    if (!email || !password) { this.error.set('Correo y contraseña son requeridos.'); return; }
    if (this.mode() === 'register' && !name) { this.error.set('El nombre es requerido.'); return; }
    if (password.length < 8) { this.error.set('La contraseña debe tener al menos 8 caracteres.'); return; }
    if (!this.acceptTerms() || !this.acceptPrivacy()) { this.error.set('Debes aceptar los Términos y Condiciones y la Política de Privacidad para continuar.'); return; }
    this.loading.set(true);
    const req = this.mode() === 'login'
      ? this.auth.login(email, password)
      : this.auth.register(name, email, password);
    req.subscribe({
      next: (res) => {
        this.loading.set(false);
        if (res.requires_2fa) { this.info.set('Tu cuenta tiene 2FA activo. Ingresa tu código para continuar.'); return; }
        if (res.user) { this.markSeen(); this.state.navigateTo('inicio'); }
      },
      error: (err) => {
        this.loading.set(false);
        const code = err?.error?.code;
        if (code === 'account_banned') this.error.set(err?.error?.error || 'Tu cuenta está baneada.');
        else if (code === 'rate_limited') this.error.set('Demasiados intentos. Espera un momento e intenta de nuevo.');
        else this.error.set(err?.error?.error || 'No se pudo iniciar sesión.');
      }
    });
  }

  submit2FA() {
    const challenge = this.auth.pendingChallenge();
    if (!challenge) { this.error.set('No hay desafío 2FA activo.'); return; }
    const code = this.twoFaCode().trim();
    const recovery = this.recoveryCode().trim();
    if (!this.useRecovery() && !code) { this.error.set('Ingresa el código de autenticación.'); return; }
    if (this.useRecovery() && !recovery) { this.error.set('Ingresa un código de recuperación.'); return; }
    this.loading.set(true); this.error.set('');
    this.auth.verify2FA(challenge, code, recovery).subscribe({
      next: (res) => { this.loading.set(false); if (res.user) { this.markSeen(); this.state.navigateTo('inicio'); } },
      error: (err) => { this.loading.set(false); this.error.set(err?.error?.error || 'Código 2FA inválido o expirado.'); }
    });
  }

  private handleGoogleCallback(accessToken: string, state: string) {
    this.loading.set(true); this.error.set('');
    this.auth.handleGoogleCallback(accessToken, state).subscribe({
      next: (res) => {
        this.loading.set(false);
        if (res.requires_2fa) { this.info.set('Tu cuenta tiene 2FA activo. Ingresa tu código para continuar.'); return; }
        if (res.user) { this.markSeen(); this.state.navigateTo('inicio'); }
      },
      error: (err) => {
        this.loading.set(false);
        const code = err?.error?.code;
        if (code === 'account_banned') this.error.set(err?.error?.error || 'Tu cuenta está baneada.');
        else if (code === 'email_not_verified') this.error.set('Tu correo de Google no está verificado. Verifícalo en Google e intenta de nuevo.');
        else if (code === 'rate_limited') this.error.set('Demasiados intentos. Espera un momento e intenta de nuevo.');
        else this.error.set(err?.error?.error || 'Error en autenticación con Google.');
      }
    });
  }
}
