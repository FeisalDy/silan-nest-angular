export type UserRole = 'GUEST' | 'EDITOR' | 'ADMIN';

export interface AuthUser {
    id?: string;
    username?: string;
    email?: string;
    role: UserRole;
}
