import { inject, Injectable, signal } from '@angular/core';
import { NovelsApiService } from '@/app/core/api/services/novels-api.service';
import { NovelDto } from '@/app/core/api/models/novel.models';

@Injectable()
export class NovelManagementStore {
    private readonly novelApiService = inject(NovelsApiService);

    readonly novels = signal<NovelDto[]>([]);
    readonly loading = signal(false);
    readonly error = signal<unknown | null>(null);

    readonly pagination = signal<{
        itemCount: number;
        page: number;
        take: number;
    } | null>(null);

    private readonly page = signal(1);
    private readonly take = signal(10);

    private readonly sort = signal<{
        sortBy?: string;
        sortOrder?: 'ASC' | 'DESC';
    }>({});

    async loadNovels() {
        this.loading.set(true);
        this.error.set(null);

        try {
            const response = await this.novelApiService.paginateNovels({
                page: this.page(),
                take: this.take(),
                order: this.sort().sortOrder,
            });

            this.novels.set(response.data);

            this.pagination.set({
                itemCount: response.meta.itemCount,
                page: response.meta.page,
                take: response.meta.take,
            });
        } catch (error) {
            this.error.set(error);
            console.error('Failed to fetch novels:', error);
        } finally {
            this.loading.set(false);
        }
    }

    setPage(page: number): void {
        this.page.set(page);
        this.loadNovels();
    }

    setTake(take: number): void {
        this.take.set(take);
        this.page.set(1);
        this.loadNovels();
    }

    setSort(sortBy: string, sortOrder?: 'ASC' | 'DESC'): void {
        this.sort.set({
            sortBy,
            sortOrder,
        });

        this.page.set(1);
        this.loadNovels();
    }
}
