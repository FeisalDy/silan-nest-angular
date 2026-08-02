// import { HttpErrorResponse, HttpEvent, HttpInterceptorFn } from '@angular/common/http';
// import { inject } from '@angular/core';
// import { Router } from '@angular/router';
// import { Observable } from 'rxjs';

// import { AuthStateService } from '../auth/auth-state.service';

// export const jwtInterceptor: HttpInterceptorFn = (request, next) => {
//     const authState = inject(AuthStateService);
//     const router = inject(Router);
//     const token = authState.token();

//     const requestWithAuth = token
//         ? request.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
//         : request;

//     return new Observable<HttpEvent<unknown>>((subscriber) => {
//         const subscription = next(requestWithAuth).subscribe({
//             next: (event) => subscriber.next(event),
//             complete: () => subscriber.complete(),
//             error: (error: unknown) => {
//                 if (error instanceof HttpErrorResponse && error.status === 401) {
//                     authState.clearSession();
//                     void router.navigateByUrl('/login');
//                 }

//                 subscriber.error(error);
//             },
//         });

//         return () => subscription.unsubscribe();
//     });
// };
