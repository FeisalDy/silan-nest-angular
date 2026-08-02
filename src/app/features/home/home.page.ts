import {
    ChangeDetectionStrategy,
    Component,
    DestroyRef,
    computed,
    inject,
    signal,
} from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { SepiaButtonComponent } from '../../shared/ui/button/sepia-button.component';
import { SepiaCardComponent } from '../../shared/ui/card/sepia-card.component';
import { NovelsFeatureStore } from '../novels/novels-feature.store';

@Component({
    selector: 'app-home-page',
    imports: [RouterLink, SepiaButtonComponent, SepiaCardComponent],
    templateUrl: './home.page.html',
    styleUrls: ['./home.page.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomePage {
    private readonly router = inject(Router);
    readonly store = inject(NovelsFeatureStore);

    readonly fallbackCover = 'https://placehold.co/200x300/fdfaf3/433422?text=Silan';
    readonly featuredIndex = signal(0);

    readonly activeFeatured = computed(() => {
        const featured = this.store.featuredNovels();
        return featured[this.featuredIndex() % (featured.length || 1)] ?? null;
    });

    constructor() {
        void this.store.loadDiscovery();

        const timer = setInterval(() => {
            if (!this.store.featuredNovels().length) {
                return;
            }

            this.featuredIndex.update((value) => (value + 1) % this.store.featuredNovels().length);
        }, 4500);

        const destroyRef = inject(DestroyRef);
        destroyRef.onDestroy(() => clearInterval(timer));
    }

    setFeatured(index: number): void {
        this.featuredIndex.set(index);
    }

    openNovel(identifier: string): void {
        void this.router.navigate(['/novel', identifier]);
    }

    openBrowse(): void {
        void this.router.navigate(['/browse']);
    }

    onItemKeydown(event: Event, identifier: string): void {
        event.preventDefault();
        void this.router.navigate(['/novel', identifier]);
    }

    timeAgo(dateIso: string): string {
        const timestamp = Date.parse(dateIso);

        if (Number.isNaN(timestamp)) {
            return 'just now';
        }

        const elapsedMinutes = Math.max(1, Math.floor((Date.now() - timestamp) / 60000));

        if (elapsedMinutes < 60) {
            return `${elapsedMinutes}m ago`;
        }

        const elapsedHours = Math.floor(elapsedMinutes / 60);

        if (elapsedHours < 24) {
            return `${elapsedHours}h ago`;
        }

        return `${Math.floor(elapsedHours / 24)}d ago`;
    }
}
