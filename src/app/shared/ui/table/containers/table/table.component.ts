import {
    ChangeDetectionStrategy,
    Component,
    computed,
    input,
    output,
    TemplateRef,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatSortModule, Sort } from '@angular/material/sort';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';

export interface TableCellContext<T> {
    $implicit: T;
    value: unknown;
    column: Column<T>;
    rowIndex: number;
}

export interface Column<T> {
    id: string;
    field?: string;
    label: string;
    cellRef?: TemplateRef<TableCellContext<T>>;
    sortable?: boolean;
}

export interface TablePagination {
    length: number;
    pageIndex: number;
    pageSize: number;
    pageSizeOptions?: number[];
    showFirstLastButtons?: boolean;
    hidePageSize?: boolean;
}

export interface RowClickEvent<T> {
    row: T;
    rowIndex: number;
}

export interface CellClickEvent<T> {
    row: T;
    value: unknown;
    column: Column<T>;
    rowIndex: number;
}

@Component({
    selector: 'app-table',
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [CommonModule, MatTableModule, MatSortModule, MatPaginatorModule],
    templateUrl: './table.component.html',
    styleUrl: './table.component.scss',
})
export class TableComponent<T> {
    dataSource = input<readonly T[]>([]);
    displayedColumns = input<Column<T>[]>([]);
    pagination = input<TablePagination | null>(null);

    rowClick = output<RowClickEvent<T>>();
    cellClick = output<CellClickEvent<T>>();

    sort = output<Sort>();
    page = output<PageEvent>();

    headerDefs = computed(() => this.displayedColumns().map((col) => col.id));

    getFieldValue(element: unknown, path?: string): unknown {
        if (!element || !path) {
            return '';
        }

        let current: unknown = element;

        for (const key of path.split('.')) {
            if (!current || typeof current !== 'object') {
                return '';
            }

            current = (current as Record<string, unknown>)[key];
        }

        return current ?? '';
    }

    onRowClick(row: T, rowIndex: number): void {
        this.rowClick.emit({ row, rowIndex });
    }

    onCellClick(event: MouseEvent, row: T, column: Column<T>, rowIndex: number): void {
        // Prevent cell click from bubbling up to row click if needed
        // event.stopPropagation();

        const value = this.getFieldValue(row, column.field);
        this.cellClick.emit({ row, value, column, rowIndex });
    }

    sortData(sortEvent: Sort): void {
        this.sort.emit(sortEvent);
    }

    pageData(pageEvent: PageEvent): void {
        this.page.emit(pageEvent);
    }
}
