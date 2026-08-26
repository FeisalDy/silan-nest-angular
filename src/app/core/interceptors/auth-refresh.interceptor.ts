import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, switchMap, throwError } from 'rxjs';
import { AuthApiService } from '../api/services/auth-api.service';
import { AuthStateService } from '../auth/auth-state.service';

let isRefreshing = false;

export const authRefreshInterceptor: HttpInterceptorFn = (req, next) => {
    const authApi = inject(AuthApiService);
    const authState = inject(AuthStateService);

    return next(req).pipe(
        catchError((error: HttpErrorResponse) => {
            const isAuthEndpoint =
                req.url.includes('/auth/refresh') ||
                req.url.includes('/auth/login') ||
                req.url.includes('/auth/logout');

            if (error.status === 401 && isAuthEndpoint) {
                if (req.url.includes('/auth/refresh')) {
                    authState.clearSession();
                }
                return throwError(() => error);
            }

            if (error.status === 401 && !isAuthEndpoint) {
                if (!isRefreshing) {
                    isRefreshing = true;

                    return authApi.refreshSession().pipe(
                        switchMap((res) => {
                            isRefreshing = false;
                            authState.setUser(res.user);
                            return next(req);
                        }),
                        catchError((refreshError) => {
                            isRefreshing = false;
                            authState.clearSession();
                            return throwError(() => refreshError);
                        }),
                    );
                }
            }

            return throwError(() => error);
        }),
    );
};
