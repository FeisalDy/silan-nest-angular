import {
    ApplicationConfig,
    inject,
    provideAppInitializer,
    provideBrowserGlobalErrorListeners,
} from '@angular/core';
import { provideHttpClient, withFetch, withInterceptors } from '@angular/common/http';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';

import { routes } from './app.routes';
import { provideClientHydration, withEventReplay } from '@angular/platform-browser';
import { API_BASE_URL } from './core/api/api.config';
// import { jwtInterceptor } from './core/interceptors/jwt.interceptor';
import { environment } from '../environments/environment';
import { providePrimeNG } from 'primeng/config';
import Aura from '@primeuix/themes/aura';
import { credentialsInterceptor } from './core/interceptors/credential.interceptor';
import { AuthStateService } from './core/auth/auth-state.service';
import { authRefreshInterceptor } from './core/interceptors/auth-refresh.interceptor';

export const appConfig: ApplicationConfig = {
    providers: [
        provideBrowserGlobalErrorListeners(),
        provideRouter(routes, withComponentInputBinding()),
        provideHttpClient(
            withInterceptors([credentialsInterceptor, authRefreshInterceptor]),
            withFetch(),
        ),
        provideAppInitializer(() => {
            const authState = inject(AuthStateService);
            return authState.initializeApp();
        }),
        { provide: API_BASE_URL, useValue: environment.apiBaseUrl },
        provideAnimationsAsync(),
        provideClientHydration(withEventReplay()),
        providePrimeNG({
            theme: { preset: Aura },
            license: environment.primeNgLicenseKey,
        }),
    ],
};
