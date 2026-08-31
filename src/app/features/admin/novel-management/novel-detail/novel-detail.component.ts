import { Component, computed, effect, inject, input, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { NovelDetailStore } from './novel-detail.store';
import { NgOptimizedImage } from '@angular/common';
import { ImageFallback } from '@/app/shared/constants/image.constant';
import {
    Column,
    TableComponent,
    TablePagination,
} from '@/app/shared/ui/table/containers/table/table.component';
import { ChapterDto } from '@/app/core/api/models/chapter.models';
import { PageEvent } from '@angular/material/paginator';
import { routes } from '@/app/core/constants/routes.constant';
import { BreadcrumbComponent } from '@/app/shared/ui/breadcrumb/breadcrumb.component';

const PAGE_SIZE_OPTIONS = [10, 25, 50] as const;

@Component({
    selector: 'app-novel-detail',
    imports: [NgOptimizedImage, TableComponent, BreadcrumbComponent],
    templateUrl: './novel-detail.component.html',
    styleUrl: './novel-detail.component.scss',
    providers: [NovelDetailStore],
})
export class NovelDetailComponent {
    routes = routes;
    imageFallback = ImageFallback;
    store = inject(NovelDetailStore);

    readonly #route = inject(ActivatedRoute);
    readonly #router = inject(Router);

    readonly id = input.required<string>();

    readonly #queryParamMap = toSignal(this.#route.queryParamMap, {
        initialValue: this.#route.snapshot.queryParamMap,
    });

    readonly page = computed(() => {
        const raw = Number(this.#queryParamMap().get('page'));
        return Number.isInteger(raw) && raw > 0 ? raw : 1;
    });

    readonly take = computed(() => {
        const raw = Number(this.#queryParamMap().get('take'));
        return (PAGE_SIZE_OPTIONS as readonly number[]).includes(raw) ? raw : 10;
    });

    readonly columns = signal<Column<ChapterDto>[]>([
        { id: 'title', field: 'title', label: 'Title' },
        { id: 'volumeNumber', field: 'volumeNumber', label: 'Volume Number' },
        { id: 'chapterNumber', field: 'chapterNumber', label: 'Chapter Number' },
        { id: 'chapterSubNumber', field: 'chapterSubNumber', label: 'Chapter Sub Number' },
    ]);

    readonly pagination = computed<TablePagination | null>(() => {
        const pagination = this.store.chapterPagination();
        if (!pagination) return null;

        return {
            length: pagination.itemCount,
            pageIndex: pagination.page - 1,
            pageSize: pagination.take,
            pageSizeOptions: [...PAGE_SIZE_OPTIONS],
            showFirstLastButtons: true,
        };
    });

    readonly breadcrumbPath = computed(() => {
        const novel = this.store.novel();
        return novel ? `${routes.ADMIN_NOVELS}/${novel.title}` : '/';
    });

    constructor() {
        effect(() => {
            const id = this.id();
            const take = this.take();
            const page = this.page();

            this.store.setChapterTake(take);
            this.store.setChapterPage(page);
            this.store.getChapters(id);
        });
    }

    ngOnInit() {
        this.store.getNovel(this.id());
    }

    onPageChange(pageEvent: PageEvent) {
        this.#router.navigate([], {
            relativeTo: this.#route,
            queryParams: {
                page: pageEvent.pageIndex + 1,
                take: pageEvent.pageSize,
            },
            queryParamsHandling: 'merge',
        });
    }

    onChapterSelect(chapter: ChapterDto) {
        this.#router.navigate(['chapters', chapter.id], { relativeTo: this.#route });
    }
}
