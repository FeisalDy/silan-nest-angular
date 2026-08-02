import { computed, inject, Injectable, signal } from '@angular/core';

import {
    ChapterAddress,
    ChapterDto,
    ChapterNavigationPointDto,
} from '../../../core/api/models/chapter.models';
import { NovelsApiService, toChapterAddress } from '../../../core/api/services/novels-api.service';

export type ReaderTheme = 'light' | 'dark' | 'sepia';

const READER_FONT_SIZE_DEFAULT = 20;
const READER_LINE_HEIGHT_DEFAULT = 1.8;
const READER_FONT_SIZE_MIN = 14;
const READER_FONT_SIZE_MAX = 32;
const READER_LINE_HEIGHT_MIN = 1.2;
const READER_LINE_HEIGHT_MAX = 2.4;

@Injectable({ providedIn: 'root' })
export class ReaderFeatureStore {
    private readonly novelsApi = inject(NovelsApiService);
    private readonly chapterCache = signal<Record<string, ChapterDto>>({});
    private readonly inFlight = new Set<string>();

    readonly activeNovelId = signal<string | null>(null);
    readonly activeAddress = signal<ChapterAddress | null>(null);
    readonly activeChapter = signal<ChapterDto | null>(null);
    readonly isLoading = signal(false);
    readonly error = signal<string | null>(null);

    readonly fontSize = signal(READER_FONT_SIZE_DEFAULT);
    readonly lineHeight = signal(READER_LINE_HEIGHT_DEFAULT);
    readonly activeTheme = signal<ReaderTheme>('sepia');
    readonly settingsOpen = signal(false);

    readonly hasPrev = computed(() => !!this.activeChapter()?.navigation?.prev);
    readonly hasNext = computed(() => !!this.activeChapter()?.navigation?.next);
    readonly fontSizeLabel = computed(() => `${this.fontSize()}px`);
    readonly lineHeightLabel = computed(() => this.lineHeight().toFixed(1));

    async loadChapter(novelId: string, address: ChapterAddress): Promise<void> {
        this.activeNovelId.set(novelId);
        this.activeAddress.set(address);
        this.error.set(null);

        const cacheKey = createCacheKey(novelId, address);
        const cachedChapter = this.chapterCache()[cacheKey];

        if (cachedChapter) {
            this.activeChapter.set(cachedChapter);
            this.prefetchAdjacentChapters(novelId, cachedChapter);
            return;
        }

        this.isLoading.set(true);

        try {
            const chapter = await this.novelsApi.getChapterByAddress(novelId, address);
            this.activeChapter.set(chapter);
            this.cacheChapter(chapter);
            this.prefetchAdjacentChapters(novelId, chapter);
        } catch {
            this.error.set('Unable to load this chapter right now.');
            this.activeChapter.set(null);
        } finally {
            this.isLoading.set(false);
        }
    }

    setTheme(theme: ReaderTheme): void {
        this.activeTheme.set(theme);
    }

    setFontSize(next: number): void {
        this.fontSize.set(clamp(next, READER_FONT_SIZE_MIN, READER_FONT_SIZE_MAX));
    }

    setLineHeight(next: number): void {
        this.lineHeight.set(clamp(next, READER_LINE_HEIGHT_MIN, READER_LINE_HEIGHT_MAX));
    }

    changeFontSize(delta: number): void {
        this.fontSize.update((value) =>
            clamp(value + delta, READER_FONT_SIZE_MIN, READER_FONT_SIZE_MAX),
        );
    }

    changeLineHeight(delta: number): void {
        this.lineHeight.update((value) =>
            clamp(value + delta, READER_LINE_HEIGHT_MIN, READER_LINE_HEIGHT_MAX),
        );
    }

    resetReadingPreferences(): void {
        this.fontSize.set(READER_FONT_SIZE_DEFAULT);
        this.lineHeight.set(READER_LINE_HEIGHT_DEFAULT);
        this.activeTheme.set('sepia');
    }

    toggleSettings(): void {
        this.settingsOpen.update((open) => !open);
    }

    getNextAddress(): ChapterAddress | null {
        const next = this.activeChapter()?.navigation?.next;
        return next ? toChapterAddress(next) : null;
    }

    getPrevAddress(): ChapterAddress | null {
        const prev = this.activeChapter()?.navigation?.prev;
        return prev ? toChapterAddress(prev) : null;
    }

    private cacheChapter(chapter: ChapterDto): void {
        const chapterAddress: ChapterAddress = {
            volumeNumber: chapter.volumeNumber,
            chapterNumber: chapter.chapterNumber,
            chapterSubNumber: chapter.chapterSubNumber,
        };

        const key = createCacheKey(chapter.novelId, chapterAddress);

        this.chapterCache.update((cache) => ({
            ...cache,
            [key]: chapter,
        }));
    }

    private prefetchAdjacentChapters(novelId: string, chapter: ChapterDto): void {
        const adjacentPoints: ChapterNavigationPointDto[] = [];

        if (chapter.navigation?.prev) {
            adjacentPoints.push(chapter.navigation.prev);
        }

        if (chapter.navigation?.next) {
            adjacentPoints.push(chapter.navigation.next);
        }

        for (const point of adjacentPoints) {
            const address = toChapterAddress(point);
            const cacheKey = createCacheKey(novelId, address);

            if (this.chapterCache()[cacheKey] || this.inFlight.has(cacheKey)) {
                continue;
            }

            this.inFlight.add(cacheKey);

            void this.novelsApi
                .getChapterByAddress(novelId, address)
                .then((prefetchedChapter) => {
                    this.cacheChapter(prefetchedChapter);
                })
                .finally(() => {
                    this.inFlight.delete(cacheKey);
                });
        }
    }
}

function createCacheKey(novelId: string, address: ChapterAddress): string {
    const chapterSubNumber = address.chapterSubNumber ?? 0;
    return `${novelId}:${address.volumeNumber}:${address.chapterNumber}:${chapterSubNumber}`;
}

function clamp(value: number, min: number, max: number): number {
    return Math.max(min, Math.min(value, max));
}
