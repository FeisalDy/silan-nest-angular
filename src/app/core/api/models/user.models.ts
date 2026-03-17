export type UserRole = 'GUEST' | 'EDITOR' | 'ADMIN';

export interface AuthUser {
  id?: string;
  email?: string;
  role: UserRole;
}

