import { inject, Injectable, signal } from '@angular/core';
import { NovelsApiService } from '@/app/core/api/services/novels-api.service';
import { NovelDto, NovelListQuery } from '@/app/core/api/models/novel.models';
import { HttpErrorResponse } from '@angular/common/http';
import { finalize, tap } from 'rxjs/operators';
import { PaginationMeta } from '@/app/shared/models/pagination.model';

@Injectable()
export class NovelListStore {
    private readonly novelApiService = inject(NovelsApiService);

    readonly novels = signal<NovelDto[]>([]);
    readonly loading = signal(false);
    readonly error = signal<HttpErrorResponse | null>(null);
    readonly pagination = signal<PaginationMeta | null>(null);

    #lastQuery: NovelListQuery = {};
    loadNovels(query: NovelListQuery) {
        this.#lastQuery = query;
        this.loading.set(true);
        this.error.set(null);

        this.novelApiService
            .list(query)
            .pipe(finalize(() => this.loading.set(false)))
            .subscribe({
                next: (novels) => {
                    this.novels.set(novels.data);
                    this.pagination.set(novels.meta);
                },
                error: (error: HttpErrorResponse) => this.error.set(error),
            });
    }

    deleteNovel(id: string) {
        return this.novelApiService.delete(id).pipe(tap(() => this.loadNovels(this.#lastQuery)));
    }
}
