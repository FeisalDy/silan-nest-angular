import { inject, Injectable, signal } from '@angular/core';
import { NovelsApiService } from '@/app/core/api/services/novels-api.service';
import { NovelDto } from '@/app/core/api/models/novel.models';
import { HttpErrorResponse } from '@angular/common/http';
import { finalize } from 'rxjs/operators';
import { SortingQuery } from '@/app/shared/models/query.model';
import { PaginationMeta } from '@/app/shared/models/pagination.model';
@Injectable()
export class NovelListStore {
    private readonly novelApiService = inject(NovelsApiService);

    readonly novels = signal<NovelDto[]>([]);
    readonly loading = signal(false);
    readonly error = signal<HttpErrorResponse | null>(null);

    readonly pagination = signal<PaginationMeta | null>(null);

    private readonly page = signal(1);
    private readonly take = signal(10);

    private readonly sort = signal<SortingQuery>({});

    loadNovels() {
        this.loading.set(true);
        this.error.set(null);

        this.novelApiService
            .list({
                page: this.page(),
                take: this.take(),
                order: this.sort().order,
            })
            .pipe(finalize(() => this.loading.set(false)))
            .subscribe({
                next: (novels) => {
                    this.novels.set(novels.data);
                    this.pagination.set(novels.meta);
                },
                error: (error: HttpErrorResponse) => {
                    this.error.set(error);
                },
            });
    }

    setPage(page: number) {
        this.page.set(page);
    }

    setTake(take: number) {
        this.take.set(take);
        this.page.set(1);
    }

    setSort(order?: 'ASC' | 'DESC') {
        this.sort.set({
            order,
        });

        this.page.set(1);
    }
}
