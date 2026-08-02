import { Injectable, inject, signal, computed } from '@angular/core';
import { AuthApiService } from '../api/services/auth-api.service';
import { AuthUser } from '../api/models/user.models';
import { LoginDto } from '../api/models/auth.models';

@Injectable({ providedIn: 'root' })
export class AuthStateService {
    private readonly authApi = inject(AuthApiService);

    private readonly currentUserSignal = signal<AuthUser | null>(null);

    readonly currentUser = this.currentUserSignal.asReadonly();
    readonly isAuthenticated = computed(() => !!this.currentUserSignal());
    readonly userRole = computed(() => this.currentUserSignal()?.role ?? null);

    async initializeApp(): Promise<void> {
        try {
            const user = await this.authApi.getProfile();
            this.setUser(user);
        } catch {
            this.setUser(null);
        }
    }

    async login(dto: LoginDto): Promise<void> {
        const { user } = await this.authApi.login(dto);
        this.setUser(user);
    }

    async logout(): Promise<void> {
        try {
            await this.authApi.logout();
        } finally {
            this.setUser(null);
        }
    }

    setUser(user: AuthUser | null): void {
        this.currentUserSignal.set(user);
    }
}
