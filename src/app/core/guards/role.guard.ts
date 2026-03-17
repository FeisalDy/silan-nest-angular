import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

import { AuthStateService } from '../auth/auth-state.service';
import { UserRole } from '../auth/auth.types';

export const roleGuard: CanActivateFn = (route) => {
  const authState = inject(AuthStateService);
  const router = inject(Router);
  const requiredRoles = (route.data['roles'] as UserRole[] | undefined) ?? [];
  const user = authState.currentUser();

  if (requiredRoles.length === 0) {
    return true;
  }

  if (!user) {
    return router.createUrlTree(['/login']);
  }

  if (requiredRoles.includes(user.role)) {
    return true;
  }

  return router.createUrlTree(['/']);
};

