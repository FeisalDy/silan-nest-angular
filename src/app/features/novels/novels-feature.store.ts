import { computed, inject, Injectable, signal } from '@angular/core';

import { ChapterDto } from '@/app/core/api/models/chapter.models';
import { NovelDto, NovelListQuery } from '@/app/core/api/models/novel.models';
import { NovelsApiService } from '@/app/core/api/services/novels-api.service';
import { PaginationMeta } from '@/app/shared/models/pagination.model';
@Injectable({ providedIn: 'root' })
export class NovelsFeatureStore {
    private readonly novelsApi = inject(NovelsApiService);

    readonly query = signal<NovelListQuery>({ order: 'ASC', page: 1, take: 10 });
    readonly browseMeta = signal<PaginationMeta>({
        page: 1,
        take: 10,
        itemCount: 0,
        pageCount: 1,
        hasPreviousPage: false,
        hasNextPage: false,
    });

    readonly browseItems = signal<NovelDto[]>([]);
    readonly browseLoading = signal(false);
    readonly browseError = signal<string | null>(null);

    readonly selectedNovel = signal<NovelDto | null>(null);
    readonly tocQuery = signal<NovelListQuery>({ page: 1, take: 10, order: 'ASC' });
    readonly tocMeta = signal<PaginationMeta>({
        page: 1,
        take: 10,
        itemCount: 0,
        pageCount: 1,
        hasPreviousPage: false,
        hasNextPage: false,
    });
    readonly novelChapters = signal<ChapterDto[]>([]);
    readonly detailLoading = signal(false);
    readonly detailError = signal<string | null>(null);

    readonly discoveryLoading = signal(false);
    readonly discoveryError = signal<string | null>(null);
    readonly featuredNovels = signal<NovelDto[]>([]);
    readonly latestUpdates = signal<NovelDto[]>([]);
    readonly topRanked = signal<NovelDto[]>([]);
    readonly newArrivals = signal<NovelDto[]>([]);

    readonly hasPrevPage = computed(() => this.browseMeta().hasPreviousPage);
    readonly hasNextPage = computed(() => this.browseMeta().hasNextPage);
    readonly hasPrevTocPage = computed(() => this.tocMeta().hasPreviousPage);
    readonly hasNextTocPage = computed(() => this.tocMeta().hasNextPage);

    setBrowseQuery(nextQuery: NovelListQuery): void {
        this.query.set({
            order: nextQuery.order ?? 'ASC',
            page: Math.max(1, nextQuery.page ?? 1),
            take: Math.max(1, nextQuery.take ?? 10),
            ...(nextQuery.q ? { q: nextQuery.q } : {}),
        });
    }

    setTocQuery(nextQuery: NovelListQuery): void {
        this.tocQuery.set({
            order: nextQuery.order ?? 'ASC',
            page: Math.max(1, nextQuery.page ?? 1),
            take: Math.max(1, nextQuery.take ?? 10),
            ...(nextQuery.q ? { q: nextQuery.q } : {}),
        });
    }

    async loadBrowse(): Promise<void> {
        this.browseLoading.set(true);
        this.browseError.set(null);

        try {
            const response = await this.novelsApi.findAll(this.query());
            this.browseItems.set(response.data);
            this.browseMeta.set(response.meta);
        } catch {
            this.browseError.set('Unable to load novels right now.');
            this.browseItems.set([]);
            this.browseMeta.set({
                page: 1,
                take: this.query().take ?? 10,
                itemCount: 0,
                pageCount: 1,
                hasPreviousPage: false,
                hasNextPage: false,
            });
        } finally {
            this.browseLoading.set(false);
        }
    }

    setSearch(query: string): void {
        this.query.update((state) => ({
            ...state,
            q: query.trim() ? query.trim() : undefined,
            page: 1,
        }));
    }

    nextPage(): void {
        if (!this.hasNextPage()) {
            return;
        }

        this.query.update((state) => ({ ...state, page: (state.page ?? 1) + 1 }));
    }

    prevPage(): void {
        if (!this.hasPrevPage()) {
            return;
        }

        this.query.update((state) => ({ ...state, page: Math.max(1, (state.page ?? 1) - 1) }));
    }

    async loadNovel(identifier: string): Promise<void> {
        this.detailLoading.set(true);
        this.detailError.set(null);

        this.novelsApi.findOne(identifier).subscribe({
            next: (novel) => {
                this.selectedNovel.set(novel);
            },
            error: () => {
                this.selectedNovel.set(null);
                this.novelChapters.set([]);
                this.detailError.set('Unable to load this novel right now.');
            },
            complete: () => {
                this.detailLoading.set(false);
            },
        });
    }

    async loadNovelChapters(identifier: string): Promise<void> {
        this.detailLoading.set(true);

        try {
            const chapters = await this.novelsApi.findChaptersByNovelId(
                identifier,
                this.tocQuery(),
            );
            this.novelChapters.set(chapters.data);
            this.tocMeta.set(chapters.meta);
        } catch {
            this.novelChapters.set([]);
            this.tocMeta.set({
                page: 1,
                take: this.tocQuery().take ?? 10,
                itemCount: 0,
                pageCount: 1,
                hasPreviousPage: false,
                hasNextPage: false,
            });
            this.detailError.set('Unable to load this novel right now.');
        } finally {
            this.detailLoading.set(false);
        }
    }

    async loadDiscovery(): Promise<void> {
        this.discoveryLoading.set(true);
        this.discoveryError.set(null);

        try {
            const [featured, latest, top, arrivals] = await Promise.all([
                this.novelsApi.paginateNovels({ order: 'DESC', take: 5, page: 1 }),
                this.novelsApi.paginateNovels({ order: 'DESC', take: 12, page: 1 }),
                this.novelsApi.paginateNovels({ order: 'ASC', take: 10, page: 1 }),
                this.novelsApi.paginateNovels({ order: 'DESC', take: 12, page: 2 }),
            ]);

            this.featuredNovels.set(featured.data);
            this.latestUpdates.set(latest.data);
            this.topRanked.set(top.data);
            this.newArrivals.set(arrivals.data);
        } catch {
            this.discoveryError.set('Unable to load discovery feed.');
            this.featuredNovels.set([]);
            this.latestUpdates.set([]);
            this.topRanked.set([]);
            this.newArrivals.set([]);
        } finally {
            this.discoveryLoading.set(false);
        }
    }

    nextTocPage(): void {
        if (!this.hasNextTocPage()) {
            return;
        }

        this.tocQuery.update((query) => ({ ...query, page: (query.page ?? 1) + 1 }));
    }

    prevTocPage(): void {
        if (!this.hasPrevTocPage()) {
            return;
        }

        this.tocQuery.update((query) => ({ ...query, page: Math.max(1, (query.page ?? 1) - 1) }));
    }
}
