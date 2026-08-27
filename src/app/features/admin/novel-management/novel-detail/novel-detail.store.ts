import { ChapterDto } from '@/app/core/api/models/chapter.models';
import { NovelDto } from '@/app/core/api/models/novel.models';
import { NovelsApiService } from '@/app/core/api/services/novels-api.service';
import { PaginationMeta } from '@/app/shared/models/pagination.model';
import { HttpErrorResponse } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { finalize } from 'rxjs/internal/operators/finalize';

@Injectable()
export class NovelDetailStore {
    readonly #novelApiService = inject(NovelsApiService);

    readonly #novel = signal<NovelDto | null>(null);
    readonly #novelLoading = signal(false);
    readonly #novelError = signal<HttpErrorResponse | null>(null);

    readonly novel = this.#novel.asReadonly();
    readonly novelLoading = this.#novelLoading.asReadonly();
    readonly novelError = this.#novelError.asReadonly();

    readonly #chapters = signal<ChapterDto[]>([]);
    readonly #chaptersLoading = signal(false);
    readonly #chaptersError = signal<HttpErrorResponse | null>(null);

    readonly chapters = this.#chapters.asReadonly();
    readonly chaptersLoading = this.#chaptersLoading.asReadonly();
    readonly chaptersError = this.#chaptersError.asReadonly();

    readonly #chapterPage = signal(1);
    readonly #chapterTake = signal(10);

    readonly chapterPage = this.#chapterPage.asReadonly();
    readonly chapterTake = this.#chapterTake.asReadonly();

    readonly #chapterPagination = signal<PaginationMeta | null>(null);
    readonly chapterPagination = this.#chapterPagination.asReadonly();

    setChapterPage(page: number) {
        this.#chapterPage.set(page);
    }

    setChapterTake(take: number) {
        this.#chapterTake.set(take);
        this.#chapterPage.set(1);
    }

    getNovel(id: string) {
        this.#novelLoading.set(true);
        this.#novelError.set(null);

        this.#novelApiService
            .getByIdOrSlug(id)
            .pipe(finalize(() => this.#novelLoading.set(false)))
            .subscribe({
                next: (novel) => this.#novel.set(novel),
                error: (error: HttpErrorResponse) => this.#novelError.set(error),
            });
    }

    getChapters(novelId: string) {
        this.#chaptersLoading.set(true);
        this.#chaptersError.set(null);

        this.#novelApiService
            .listChaptersByNovelId(novelId, {
                page: this.chapterPage(),
                take: this.chapterTake(),
            })
            .pipe(finalize(() => this.#chaptersLoading.set(false)))
            .subscribe({
                next: (chapters) => {
                    this.#chapters.set(chapters.data);
                    this.#chapterPagination.set(chapters.meta);
                },
                error: (error: HttpErrorResponse) => this.#chaptersError.set(error),
            });
    }
}
