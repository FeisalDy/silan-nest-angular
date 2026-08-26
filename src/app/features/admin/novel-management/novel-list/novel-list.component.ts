import {
    Column,
    TableCellContext,
    TableComponent,
    TablePagination,
} from '@/app/shared/ui/table/containers/table/table.component';
import { Component, computed, inject, signal, TemplateRef, viewChild } from '@angular/core';
import { Sort } from '@angular/material/sort';
import { DatePipe } from '@angular/common';
import { PageEvent } from '@angular/material/paginator';
import { NovelDto } from '@/app/core/api/models/novel.models';
import { ActivatedRoute, Router } from '@angular/router';
import { NovelListStore } from './novel-list.store';

@Component({
    selector: 'app-novel-list',
    imports: [TableComponent, DatePipe],
    templateUrl: './novel-list.component.html',
    styleUrl: './novel-list.component.scss',
    providers: [NovelListStore],
})
export class NovelListComponent {
    private router = inject(Router);
    private route = inject(ActivatedRoute);
    readonly store = inject(NovelListStore);

    readonly createdAtCell = viewChild<TemplateRef<TableCellContext<NovelDto>>>('createdAtCell');
    readonly actionsCell = viewChild<TemplateRef<TableCellContext<NovelDto>>>('actionsCell');

    readonly columns = signal<Column<NovelDto>[]>([]);
    readonly tablePagination = signal<TablePagination | null>(null);

    readonly pagination = computed<TablePagination | null>(() => {
        const pagination = this.store.pagination();

        if (!pagination) {
            return null;
        }

        return {
            length: pagination.itemCount,
            pageIndex: pagination.page - 1,
            pageSize: pagination.take,
            pageSizeOptions: [10, 25, 50],
            showFirstLastButtons: true,
        };
    });

    ngAfterViewInit() {
        this.initializeColumns();
        this.store.loadNovels();
    }

    initializeColumns() {
        this.columns.set([
            {
                id: 'title',
                field: 'title',
                label: 'Title',
            },
            {
                id: 'author',
                field: 'author.name',
                label: 'Author',
            },
            {
                id: 'createdAt',
                field: 'createdAt',
                label: 'Created At',
                cellRef: this.createdAtCell(),
            },
            {
                id: 'actions',
                label: 'Actions',
                cellRef: this.actionsCell(),
            },
        ]);
    }

    onSortTable(sortEvent: Sort) {
        const sortOrder = sortEvent.direction.toUpperCase() as 'ASC' | 'DESC' | '';

        //TODO: Implement sorting logic in the store based on the sortEvent.active and sortOrder values

        // this.store.setSort(sortEvent.active, sortOrder || undefined);
    }

    onPageChange(pageEvent: PageEvent) {
        this.store.setPage(pageEvent.pageIndex + 1);
        this.store.setTake(pageEvent.pageSize);
    }

    editNovel(novel: NovelDto) {}
    deleteNovel(novel: NovelDto) {}
    navigateToDetail(novel: NovelDto) {
        this.router.navigate([novel.id], { relativeTo: this.route });
    }
}
