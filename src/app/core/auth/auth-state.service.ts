import { computed, inject, Injectable, PLATFORM_ID, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

import { SILAN_AUTH_TOKEN_KEY } from './auth.constants';
import { AuthUser } from './auth.types';
import { parseUserFromToken } from './jwt-user.util';

@Injectable({ providedIn: 'root' })
export class AuthStateService {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly initialToken = this.readStoredToken();

  readonly token = signal<string | null>(this.initialToken);
  readonly currentUser = signal<AuthUser | null>(
    this.initialToken ? parseUserFromToken(this.initialToken) : null,
  );
  readonly isAuthenticated = computed(() => this.token() !== null);

  setSession(token: string, user: AuthUser | null): void {
    this.setToken(token);
    this.currentUser.set(user ?? parseUserFromToken(token));
  }

  setCurrentUser(user: AuthUser | null): void {
    this.currentUser.set(user);
  }

  clearSession(): void {
    this.setToken(null);
    this.currentUser.set(null);
  }

  logout(): void {
    this.clearSession();
  }

  private setToken(token: string | null): void {
    this.token.set(token);

    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    if (token) {
      localStorage.setItem(SILAN_AUTH_TOKEN_KEY, token);
      return;
    }

    localStorage.removeItem(SILAN_AUTH_TOKEN_KEY);
  }

  private readStoredToken(): string | null {
    if (!isPlatformBrowser(this.platformId)) {
      return null;
    }

    return localStorage.getItem(SILAN_AUTH_TOKEN_KEY);
  }
}

