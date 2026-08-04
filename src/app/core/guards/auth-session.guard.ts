import { inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { CanActivateFn, Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';

import { AuthStateService } from '../auth/auth-state.service';

export const authSessionGuard: CanActivateFn = async () => {
    const authState = inject(AuthStateService);
    const router = inject(Router);
    const platformId = inject(PLATFORM_ID);

    if (!isPlatformBrowser(platformId)) {
        return true;
    }

    await authState.initializeApp();

    if (authState.isAuthenticated()) {
        return true;
    }

    return router.createUrlTree(['/login']);
};
