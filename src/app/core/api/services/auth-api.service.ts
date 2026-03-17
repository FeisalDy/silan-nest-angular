import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { API_BASE_URL, joinApiUrl } from '../api.config';
import { AuthSessionDto, CreateUserDto, LoginDto, RawLoginResponse } from '../models/auth.models';
import { AuthUser, UserRole } from '../models/user.models';
import { parseUserFromToken } from '../../auth/jwt-user.util';

@Injectable({ providedIn: 'root' })
export class AuthApiService {
  private readonly http = inject(HttpClient);
  private readonly apiBaseUrl = inject(API_BASE_URL);

  async register(payload: CreateUserDto): Promise<void> {
    await firstValueFrom(
      this.http.post<void>(joinApiUrl(this.apiBaseUrl, '/auth/register'), payload),
    );
  }

  async login(payload: LoginDto): Promise<AuthSessionDto> {
    const response = await firstValueFrom(
      this.http.post<RawLoginResponse>(joinApiUrl(this.apiBaseUrl, '/auth/login'), payload),
    );

    return normalizeAuthSession(response);
  }
}

function normalizeAuthSession(response: RawLoginResponse): AuthSessionDto {
  if (typeof response === 'string') {
    return { token: response, user: parseUserFromToken(response) };
  }

  const token = response.token ?? response.accessToken ?? response.jwt;

  if (!token) {
    throw new Error('Login response did not include a token.');
  }

  return {
    token,
    user: normalizeAuthUser(response.user) ?? parseUserFromToken(token),
  };
}

function normalizeAuthUser(user: unknown): AuthUser | null {
  if (!isObject(user)) {
    return null;
  }

  const role = normalizeRole(user['role']);

  if (!role) {
    return null;
  }

  const id = asString(user['id']) ?? asString(user['sub']);
  const email = asString(user['email']);

  return {
    role,
    ...(id ? { id } : {}),
    ...(email ? { email } : {}),
  };
}

function normalizeRole(value: unknown): UserRole | null {
  if (typeof value !== 'string') {
    return null;
  }

  const normalized = value.toUpperCase();
  return normalized === 'GUEST' || normalized === 'EDITOR' || normalized === 'ADMIN'
    ? normalized
    : null;
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function asString(value: unknown): string | undefined {
  return typeof value === 'string' && value.length > 0 ? value : undefined;
}


