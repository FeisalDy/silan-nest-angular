import { AuthUser } from './user.models';

export interface CreateUserDto {
    email: string;
    password: string;
}

export interface LoginDto {
    email: string;
    password: string;
}

export interface AuthSessionDto {
    token: string;
    user: AuthUser | null;
}

export type RawLoginResponse =
    | string
    | {
          token?: string;
          accessToken?: string;
          jwt?: string;
          user?: AuthUser | null;
      };

export type ProfileResponse = {
    id: string;
    email: string;
    role: string;
};
