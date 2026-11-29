import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const roleGuard: CanActivateFn = (route) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const expectedRoles = route.data['roles'] as string[] | undefined;

  const user = auth.currentUser();
  if (!auth.isAuthenticated() || !user) {
    return router.createUrlTree(['/login']);
  }

  if (expectedRoles?.length && !expectedRoles.includes(user.role)) {
    return router.createUrlTree(['/inicio']);
  }

  return true;
};
