import { inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { CanActivateFn, Router } from '@angular/router';

import { AuthStateService } from '../auth/auth-state.service';

export const authSessionGuard: CanActivateFn = () => {
    const authState = inject(AuthStateService);
    const router = inject(Router);
    const platformId = inject(PLATFORM_ID);

    // During SSR there is no localStorage, so defer auth decision to browser hydration.
    if (!isPlatformBrowser(platformId)) {
        return true;
    }

    if (authState.isAuthenticated()) {
        return true;
    }

    return router.createUrlTree(['/login']);
};
