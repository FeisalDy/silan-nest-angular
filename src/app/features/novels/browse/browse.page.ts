import { ChangeDetectionStrategy, Component, effect, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { SepiaButtonComponent } from '../../../shared/ui/button/sepia-button.component';
import { SepiaCardComponent } from '../../../shared/ui/card/sepia-card.component';
import { SepiaInputComponent } from '../../../shared/ui/input/sepia-input.component';
import { NovelsFeatureStore } from '../novels-feature.store';

@Component({
    selector: 'app-browse-page',
    imports: [
        ReactiveFormsModule,
        SepiaButtonComponent,
        SepiaCardComponent,
        SepiaInputComponent,
        RouterLink,
    ],
    templateUrl: './browse.page.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BrowsePage {
    readonly store = inject(NovelsFeatureStore);
    private readonly router = inject(Router);
    private readonly route = inject(ActivatedRoute);
    private readonly queryParamMap = toSignal(this.route.queryParamMap, {
        initialValue: this.route.snapshot.queryParamMap,
    });
    readonly searchControl = new FormControl('', { nonNullable: true });
    readonly fallbackCover = 'https://placehold.co/120x172/fdfaf3/433422?text=Silan';
    readonly fallbackAuthorPhoto = 'https://placehold.co/48x48/fdfaf3/433422?text=A';

    constructor() {
        effect(() => {
            const params = this.queryParamMap();
            const q = params.get('q') ?? undefined;
            const page = parsePositiveNumber(params.get('page')) ?? 1;
            const take = parsePositiveNumber(params.get('take')) ?? 10;

            this.store.setBrowseQuery({ q, page, take, order: 'ASC' });
            this.searchControl.setValue(q ?? '', { emitEvent: false });
            void this.store.loadBrowse();
        });
    }

    onSearch(event: Event): void {
        event.preventDefault();
        this.store.setSearch(this.searchControl.getRawValue());
        void this.syncBrowseQueryToUrl();
    }

    goNext(): void {
        this.store.nextPage();
        void this.syncBrowseQueryToUrl();
    }

    goPrev(): void {
        this.store.prevPage();
        void this.syncBrowseQueryToUrl();
    }

    openNovel(identifier: string): void {
        void this.router.navigate(['/novel', identifier]);
    }

    private syncBrowseQueryToUrl(): Promise<boolean> {
        const query = this.store.query();

        return this.router.navigate([], {
            relativeTo: this.route,
            queryParams: {
                ...(query.q ? { q: query.q } : { q: null }),
                page: query.page ?? 1,
                take: query.take ?? 10,
            },
            queryParamsHandling: 'merge',
        });
    }
}

function parsePositiveNumber(value: string | null): number | undefined {
    if (!value) {
        return undefined;
    }

    const parsed = Number(value);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : undefined;
}
