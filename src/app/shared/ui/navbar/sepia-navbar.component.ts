import {
    ChangeDetectionStrategy,
    Component,
    DestroyRef,
    DOCUMENT,
    PLATFORM_ID,
    computed,
    effect,
    inject,
    signal,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Router, RouterLink } from '@angular/router';

import { AuthStateService } from '../../../core/auth/auth-state.service';
import { NavbarSearchStore } from '../../../features/novels/navbar-search.store';

type AppTheme = 'sepia' | 'light' | 'dark';

@Component({
    selector: 'app-sepia-navbar',
    imports: [RouterLink],
    templateUrl: './sepia-navbar.component.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SepiaNavbarComponent {
    readonly searchStore = inject(NavbarSearchStore);
    readonly authState = inject(AuthStateService);

    private readonly router = inject(Router);
    private readonly document = inject(DOCUMENT);
    private readonly platformId = inject(PLATFORM_ID);

    readonly showQuickResults = signal(false);
    readonly activeTheme = signal<AppTheme>('sepia');

    readonly isEditorOrAdmin = computed(() => {
        const role = this.authState.currentUser()?.role;
        return role === 'ADMIN' || role === 'EDITOR';
    });

    constructor() {
        const destroyRef = inject(DestroyRef);

        effect((onCleanup) => {
            if (!isPlatformBrowser(this.platformId)) {
                return;
            }

            const handler = () => {
                this.showQuickResults.set(false);
                this.searchStore.closeQuickResults();
            };

            this.document.addEventListener('click', handler);
            onCleanup(() => this.document.removeEventListener('click', handler));
        });

        effect(() => {
            if (!isPlatformBrowser(this.platformId)) {
                return;
            }

            this.document.documentElement.setAttribute('data-theme', this.activeTheme());
        });

        destroyRef.onDestroy(() => {
            this.searchStore.closeMobileMenu();
            this.searchStore.closeMobileSearch();
        });
    }

    onSearchInput(event: Event): void {
        event.stopPropagation();
        const target = event.target as HTMLInputElement;
        this.showQuickResults.set(true);
        this.searchStore.setQuery(target.value);
    }

    onQuickResultNavigate(): void {
        this.showQuickResults.set(false);
        this.searchStore.closeQuickResults();
        this.searchStore.closeMobileSearch();
    }

    goToProfile(): void {
        const destination = this.authState.isAuthenticated() ? '/profile' : '/login';
        void this.router.navigateByUrl(destination);
    }

    goToAdmin(): void {
        void this.router.navigateByUrl('/admin');
    }

    logout(): void {
        this.authState.logout();
        this.searchStore.closeMobileMenu();
        void this.router.navigateByUrl('/login');
    }

    onMobileLogout(): void {
        this.logout();
        this.searchStore.closeMobileMenu();
    }

    cycleTheme(): void {
        const nextTheme: Record<AppTheme, AppTheme> = {
            sepia: 'light',
            light: 'dark',
            dark: 'sepia',
        };

        this.activeTheme.set(nextTheme[this.activeTheme()]);
    }
}
