import { ChangeDetectionStrategy, Component, computed, effect, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';

import { SepiaButtonComponent } from '../../../shared/ui/button/sepia-button.component';
import { SepiaCardComponent } from '../../../shared/ui/card/sepia-card.component';
import { SepiaInputComponent } from '../../../shared/ui/input/sepia-input.component';
import { NovelsFeatureStore } from '../novels-feature.store';

@Component({
    selector: 'app-novel-detail-page',
    imports: [ReactiveFormsModule, SepiaCardComponent, SepiaButtonComponent],
    templateUrl: './novel-detail.page.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NovelDetailPage {
    private readonly route = inject(ActivatedRoute);
    private readonly router = inject(Router);
    readonly store = inject(NovelsFeatureStore);
    readonly fallbackCover = 'https://placehold.co/192x280/fdfaf3/433422?text=Silan';
    readonly fallbackAuthorPhoto = 'https://placehold.co/120x120/fdfaf3/433422?text=Author';
    readonly tocSearchControl = new FormControl('', { nonNullable: true });
    private readonly routeParamMap = toSignal(this.route.paramMap, {
        initialValue: this.route.snapshot.paramMap,
    });
    private readonly queryParamMap = toSignal(this.route.queryParamMap, {
        initialValue: this.route.snapshot.queryParamMap,
    });

    readonly identifier = computed(() => this.routeParamMap().get('id') ?? 'unknown');

    private readonly loadNovelEffect = effect(() => {
        const identifier = this.identifier();

        if (!identifier || identifier === 'unknown') {
            return;
        }

        void this.store.loadNovel(identifier);
    });

    private readonly loadNovelChaptersEffect = effect(() => {
        const identifier = this.identifier();

        if (!identifier || identifier === 'unknown') {
            return;
        }

        const params = this.queryParamMap();
        const tocPage = parsePositiveNumber(params.get('tocPage')) ?? 1;
        const tocTake = parsePositiveNumber(params.get('tocTake')) ?? 10;
        const tocQ = params.get('tocQ') ?? undefined;

        this.store.setTocQuery({
            page: tocPage,
            take: tocTake,
            order: 'ASC',
            ...(tocQ ? { q: tocQ } : {}),
        });
        this.tocSearchControl.setValue(tocQ ?? '', { emitEvent: false });

        void this.store.loadNovelChapters(identifier);
    });

    startReading(): void {
        const first = this.store.novelChapters()[0];

        if (!first) {
            return;
        }

        void this.router.navigate([
            '/novel',
            first.novelId,
            'chapter',
            first.volumeNumber,
            first.chapterNumber,
            first.chapterSubNumber,
        ]);
    }

    openChapter(
        event: Event,
        novelId: string,
        volumeNumber: number,
        chapterNumber: number,
        chapterSubNumber: number,
    ): void {
        event.preventDefault();
        void this.router.navigate([
            '/novel',
            novelId,
            'chapter',
            volumeNumber,
            chapterNumber,
            chapterSubNumber,
        ]);
    }

    applyTocSearch(event: Event): void {
        event.preventDefault();
        this.store.setTocQuery({
            ...this.store.tocQuery(),
            q: this.tocSearchControl.getRawValue().trim() || undefined,
            page: 1,
        });
        void this.syncTocQueryToUrl();
    }

    goNextTocPage(): void {
        this.store.nextTocPage();
        void this.syncTocQueryToUrl();
    }

    goPrevTocPage(): void {
        this.store.prevTocPage();
        void this.syncTocQueryToUrl();
    }

    goBrowse(): void {
        void this.router.navigate(['/browse']);
    }

    private syncTocQueryToUrl(): Promise<boolean> {
        const tocQuery = this.store.tocQuery();

        return this.router.navigate([], {
            relativeTo: this.route,
            queryParams: {
                ...(tocQuery.q ? { tocQ: tocQuery.q } : { tocQ: null }),
                tocPage: tocQuery.page ?? 1,
                tocTake: tocQuery.take ?? 10,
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
