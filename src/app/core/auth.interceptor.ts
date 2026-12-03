import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, switchMap, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const router = inject(Router);

  const isApiRequest = req.url.includes('/api/v1/');
  const isAuthEndpoint = req.url.includes('/auth/google') || req.url.includes('/auth/refresh') || req.url.includes('/auth/2fa/verify');
  if (!isApiRequest || isAuthEndpoint) return next(req);

  const token = auth.getToken();
  const authedReq = token ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }) : req;

  return next(authedReq).pipe(
    catchError((error: HttpErrorResponse) => {
      const code = error?.error?.code;
      if (error.status === 401 && code === 'account_banned') {
        auth.clearLocalAuth();
        router.navigate(['/login'], { queryParams: { reason: 'banned' } });
        return throwError(() => error);
      }
      const retried = req.headers.has('x-auth-retried');
      const canRefresh = !retried && !!auth.getRefreshToken() && !req.url.includes('/auth/logout');
      if (error.status === 401 && canRefresh && (code === 'token_invalid' || code === 'session_revoked' || code === 'invalid_refresh' || !code)) {
        return auth.refreshToken().pipe(
          switchMap((newToken) => {
            if (!newToken) { auth.clearLocalAuth(); router.navigate(['/login']); return throwError(() => error); }
            return next(req.clone({ setHeaders: { Authorization: `Bearer ${newToken}`, 'x-auth-retried': '1' } }));
          }),
          catchError((refreshErr) => { auth.clearLocalAuth(); router.navigate(['/login']); return throwError(() => refreshErr); })
        );
      }
      if (error.status === 401) { auth.clearLocalAuth(); router.navigate(['/login']); }
      return throwError(() => error);
    }),
  );
};
