// import {
//     Column,
//     TableCellContext,
//     TableComponent,
//     TablePagination,
// } from '@/app/shared/ui/table/containers/table/table.component';
// import { Component, computed, inject, signal, TemplateRef, viewChild } from '@angular/core';
// import { Sort } from '@angular/material/sort';
// import { DatePipe } from '@angular/common';
// import { PageEvent } from '@angular/material/paginator';
// import { NovelDto } from '@/app/core/api/models/novel.models';
// import { ActivatedRoute, Router } from '@angular/router';
// import { NovelListStore } from './novel-list.store';

// @Component({
//     selector: 'app-novel-list',
//     imports: [TableComponent, DatePipe],
//     templateUrl: './novel-list.component.html',
//     styleUrl: './novel-list.component.scss',
//     providers: [NovelListStore],
// })
// export class NovelListComponent {
//     private router = inject(Router);
//     private route = inject(ActivatedRoute);
//     readonly store = inject(NovelListStore);

//     readonly createdAtCell = viewChild<TemplateRef<TableCellContext<NovelDto>>>('createdAtCell');
//     readonly actionsCell = viewChild<TemplateRef<TableCellContext<NovelDto>>>('actionsCell');

//     readonly columns = signal<Column<NovelDto>[]>([]);
//     readonly tablePagination = signal<TablePagination | null>(null);

//     readonly pagination = computed<TablePagination | null>(() => {
//         const pagination = this.store.pagination();

//         if (!pagination) {
//             return null;
//         }

//         return {
//             length: pagination.itemCount,
//             pageIndex: pagination.page - 1,
//             pageSize: pagination.take,
//             pageSizeOptions: [10, 25, 50],
//             showFirstLastButtons: true,
//         };
//     });

//     ngAfterViewInit() {
//         this.initializeColumns();
//         this.store.loadNovels();
//     }

//     initializeColumns() {
//         this.columns.set([
//             {
//                 id: 'title',
//                 field: 'title',
//                 label: 'Title',
//             },
//             {
//                 id: 'author',
//                 field: 'author.name',
//                 label: 'Author',
//             },
//             {
//                 id: 'createdAt',
//                 field: 'createdAt',
//                 label: 'Created At',
//                 cellRef: this.createdAtCell(),
//             },
//             {
//                 id: 'actions',
//                 label: 'Actions',
//                 cellRef: this.actionsCell(),
//             },
//         ]);
//     }

//     onSortTable(sortEvent: Sort) {
//         const sortOrder = sortEvent.direction.toUpperCase() as 'ASC' | 'DESC' | '';

//         //TODO: Implement sorting logic in the store based on the sortEvent.active and sortOrder values

//         // this.store.setSort(sortEvent.active, sortOrder || undefined);
//     }

//     onPageChange(pageEvent: PageEvent) {
//         this.store.setPage(pageEvent.pageIndex + 1);
//         this.store.setTake(pageEvent.pageSize);
//     }

//     editNovel(novel: NovelDto) {}
//     deleteNovel(novel: NovelDto) {}
//     navigateToDetail(novel: NovelDto) {
//         this.router.navigate([novel.id], { relativeTo: this.route });
//     }
// }

import {
    Column,
    TableCellContext,
    TableComponent,
    TablePagination,
} from '@/app/shared/ui/table/containers/table/table.component';
import { Component, computed, effect, signal, TemplateRef, viewChild, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Sort } from '@angular/material/sort';
import { DatePipe } from '@angular/common';
import { PageEvent } from '@angular/material/paginator';
import { NovelDto } from '@/app/core/api/models/novel.models';
import { ActivatedRoute, Router } from '@angular/router';
import { NovelListStore } from './novel-list.store';
import { ConfirmDialogService } from '@/app/shared/services/confirm-dialog.service';
import { filter, switchMap } from 'rxjs';

const PAGE_SIZE_OPTIONS = [10, 25, 50] as const;

@Component({
    selector: 'app-novel-list',
    imports: [TableComponent, DatePipe],
    templateUrl: './novel-list.component.html',
    styleUrl: './novel-list.component.scss',
    providers: [NovelListStore],
})
export class NovelListComponent {
    #router = inject(Router);
    #route = inject(ActivatedRoute);
    readonly store = inject(NovelListStore);
    readonly #confirmDialog = inject(ConfirmDialogService);

    readonly createdAtCell = viewChild<TemplateRef<TableCellContext<NovelDto>>>('createdAtCell');
    readonly actionsCell = viewChild<TemplateRef<TableCellContext<NovelDto>>>('actionsCell');

    readonly columns = signal<Column<NovelDto>[]>([
        { id: 'title', field: 'title', label: 'Title' },
        { id: 'author', field: 'author.name', label: 'Author' },
        { id: 'createdAt', field: 'createdAt', label: 'Created At', cellRef: undefined },
        { id: 'actions', label: 'Actions', cellRef: undefined },
    ]);

    // URL is the source of truth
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

    // readonly sortBy = computed(() => this.#queryParamMap().get('sortBy') ?? undefined);

    readonly order = computed<'ASC' | 'DESC' | undefined>(() => {
        const raw = this.#queryParamMap().get('order');
        return raw === 'ASC' || raw === 'DESC' ? raw : undefined;
    });

    readonly pagination = computed<TablePagination | null>(() => {
        const pagination = this.store.pagination();
        if (!pagination) return null;

        return {
            length: pagination.itemCount,
            pageIndex: pagination.page - 1,
            pageSize: pagination.take,
            pageSizeOptions: [...PAGE_SIZE_OPTIONS],
            showFirstLastButtons: true,
        };
    });

    constructor() {
        effect(() => {
            this.store.loadNovels({
                page: this.page(),
                take: this.take(),
                order: this.order(),
            });
        });
    }

    ngAfterViewInit() {
        this.columns.update((cols) =>
            cols.map((c) => {
                if (c.id === 'createdAt') return { ...c, cellRef: this.createdAtCell() };
                if (c.id === 'actions') return { ...c, cellRef: this.actionsCell() };
                return c;
            }),
        );
    }

    onSortTable(sortEvent: Sort) {
        const order = sortEvent.direction
            ? (sortEvent.direction.toUpperCase() as 'ASC' | 'DESC')
            : undefined;

        this.#navigate({
            sortBy: order ? sortEvent.active : null,
            order: order ?? null,
            page: 1, // reset page on re-sort
        });
    }

    onPageChange(pageEvent: PageEvent) {
        this.#navigate({
            page: pageEvent.pageIndex + 1,
            take: pageEvent.pageSize,
        });
    }

    editNovel(novel: NovelDto) {}
    deleteNovel(novel: NovelDto) {
        this.#confirmDialog
            .confirm({
                title: 'Delete novel',
                dialogText: `Delete "${novel.title}"? This cannot be undone.`,
                submitButtonText: 'Delete',
            })
            .pipe(
                filter((confirmed) => confirmed),
                switchMap(() => this.store.deleteNovel(novel.id)),
            )
            .subscribe({
                next: () => {
                    const isLastItemOnPage = this.store.novels().length === 0;
                    if (isLastItemOnPage && this.page() > 1) {
                        this.#navigate({ page: this.page() - 1 });
                    }
                },
                error: (err) => {
                    /* toast/snackbar */
                },
            });
    }

    navigateToDetail(novel: NovelDto) {
        this.#router.navigate([novel.id], { relativeTo: this.#route });
    }

    #navigate(params: Record<string, string | number | null>) {
        this.#router.navigate([], {
            relativeTo: this.#route,
            queryParams: params,
            queryParamsHandling: 'merge',
        });
    }
}
