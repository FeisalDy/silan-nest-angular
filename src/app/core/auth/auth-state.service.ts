import { computed, inject, Injectable, PLATFORM_ID, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

import { SILAN_AUTH_TOKEN_KEY, SILAN_AUTH_USER_KEY } from './auth.constants';
import { AuthUser } from './auth.types';

@Injectable({ providedIn: 'root' })
export class AuthStateService {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly initialToken = this.readStoredToken();
  private readonly initialUser = this.readStoredUser();

  readonly token = signal<string | null>(this.initialToken);
  readonly currentUser = signal<AuthUser | null>(this.initialUser);
  readonly isAuthenticated = computed(() => this.token() !== null);

  setSession(token: string, user: AuthUser | null): void {
    this.setToken(token);
    this.setStoredUser(user);
  }

  setCurrentUser(user: AuthUser | null): void {
    this.setStoredUser(user);
  }

  clearSession(): void {
    this.setToken(null);
    this.setStoredUser(null);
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

  private setStoredUser(user: AuthUser | null): void {
    this.currentUser.set(user);

    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    if (user) {
      localStorage.setItem(SILAN_AUTH_USER_KEY, JSON.stringify(user));
      return;
    }

    localStorage.removeItem(SILAN_AUTH_USER_KEY);
  }

  private readStoredToken(): string | null {
    if (!isPlatformBrowser(this.platformId)) {
      return null;
    }

    return localStorage.getItem(SILAN_AUTH_TOKEN_KEY);
  }

  private readStoredUser(): AuthUser | null {
    if (!isPlatformBrowser(this.platformId)) {
      return null;
    }

    const raw = localStorage.getItem(SILAN_AUTH_USER_KEY);

    if (!raw) {
      return null;
    }

    try {
      const parsed = JSON.parse(raw) as Partial<AuthUser> | null;

      if (!parsed || typeof parsed !== 'object') {
        return null;
      }

      const role = normalizeRole(parsed.role);

      if (!role) {
        return null;
      }

      return {
        role,
        ...(typeof parsed.id === 'string' && parsed.id.length ? { id: parsed.id } : {}),
        ...(typeof parsed.email === 'string' && parsed.email.length ? { email: parsed.email } : {}),
      };
    } catch {
      return null;
    }
  }
}

function normalizeRole(role: unknown): AuthUser['role'] | null {
  if (typeof role !== 'string') {
    return null;
  }

  const normalized = role.toUpperCase();
  return normalized === 'ADMIN' || normalized === 'EDITOR' || normalized === 'GUEST'
    ? normalized
    : null;
}

