import { inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { CanActivateFn, Router } from '@angular/router';

import { AuthStateService } from '../auth/auth-state.service';
import { UserRole } from '../auth/auth.types';

export const roleGuard: CanActivateFn = (route) => {
    const authState = inject(AuthStateService);
    const router = inject(Router);
    const platformId = inject(PLATFORM_ID);
    const requiredRoles = (route.data['roles'] as UserRole[] | undefined) ?? [];
    const user = authState.currentUser();

    // During SSR there is no persisted user context, so defer role check to the browser.
    if (!isPlatformBrowser(platformId)) {
        return true;
    }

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
