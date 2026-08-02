import { inject, Injectable, signal } from '@angular/core';

import { NovelDto } from '../../core/api/models/novel.models';
import { NovelsApiService } from '../../core/api/services/novels-api.service';

@Injectable({ providedIn: 'root' })
export class NavbarSearchStore {
    private readonly novelsApi = inject(NovelsApiService);
    private debounceTimer: ReturnType<typeof setTimeout> | null = null;
    private latestRequestId = 0;

    readonly query = signal('');
    readonly isLoading = signal(false);
    readonly quickResults = signal<NovelDto[]>([]);
    readonly error = signal<string | null>(null);
    readonly mobileSearchOpen = signal(false);
    readonly mobileMenuOpen = signal(false);

    setQuery(value: string): void {
        this.query.set(value);

        if (this.debounceTimer) {
            clearTimeout(this.debounceTimer);
            this.debounceTimer = null;
        }

        if (!value.trim()) {
            this.quickResults.set([]);
            this.error.set(null);
            return;
        }

        this.debounceTimer = setTimeout(() => {
            void this.fetchQuickResults(value);
        }, 280);
    }

    closeQuickResults(): void {
        this.quickResults.set([]);
    }

    toggleMobileSearch(): void {
        this.mobileSearchOpen.update((open) => !open);
    }

    closeMobileSearch(): void {
        this.mobileSearchOpen.set(false);
    }

    toggleMobileMenu(): void {
        this.mobileMenuOpen.update((open) => !open);
    }

    closeMobileMenu(): void {
        this.mobileMenuOpen.set(false);
    }

    private async fetchQuickResults(query: string): Promise<void> {
        const trimmedQuery = query.trim();

        if (!trimmedQuery) {
            this.quickResults.set([]);
            return;
        }

        const requestId = ++this.latestRequestId;
        this.isLoading.set(true);
        this.error.set(null);

        try {
            const response = await this.novelsApi.paginateNovels({
                q: trimmedQuery,
                take: 5,
                page: 1,
                order: 'DESC',
            });

            if (requestId !== this.latestRequestId) {
                return;
            }

            this.quickResults.set(response.data);
        } catch {
            if (requestId !== this.latestRequestId) {
                return;
            }

            this.quickResults.set([]);
            this.error.set('Search is currently unavailable.');
        } finally {
            if (requestId === this.latestRequestId) {
                this.isLoading.set(false);
            }
        }
    }
}
