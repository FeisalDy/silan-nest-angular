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
import { NovelManagementStore } from '../novel-management.store';
import { NovelDto } from '@/app/core/api/models/novel.models';

@Component({
    selector: 'app-novel-list',
    imports: [TableComponent, DatePipe],
    templateUrl: './novel-list.component.html',
    styleUrl: './novel-list.component.scss',
})
export class NovelListComponent {
    readonly store = inject(NovelManagementStore);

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

    ngAfterViewInit(): void {
        this.initializeColumns();
        this.store.loadNovels();
    }

    initializeColumns(): void {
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

    onSortTable(sortEvent: Sort): void {
        const sortOrder = sortEvent.direction.toUpperCase() as 'ASC' | 'DESC' | '';

        this.store.setSort(sortEvent.active, sortOrder || undefined);
    }

    onPageChange(pageEvent: PageEvent): void {
        this.store.setPage(pageEvent.pageIndex + 1);
        this.store.setTake(pageEvent.pageSize);
    }

    getPagination(): TablePagination | null {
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
    }

    editNovel(novel: NovelDto): void {}
    deleteNovel(novel: NovelDto): void {}
}
