import { CommonModule } from '@angular/common';
import { Component, computed, input, output, TemplateRef } from '@angular/core';
import { MatTableModule } from '@angular/material/table';
import { MatSortModule, Sort } from '@angular/material/sort';
import { MatPaginatorModule } from '@angular/material/paginator';

export interface Column {
    field: string;
    cellRef?: TemplateRef<any>;
    label: string;
}

@Component({
    selector: 'app-table',
    standalone: true,
    imports: [CommonModule, MatTableModule, MatSortModule, MatPaginatorModule],
    templateUrl: './table.component.html',
    styleUrl: './table.component.scss',
})
export class TableComponent {
    dataSource = input<any[]>([]);
    displayedColumns = input<Column[]>([]);
    sort = output<Sort>();

    headerDefs = computed(() => this.displayedColumns().map((col) => col.field));

    getFieldValue(element: any, path: string): any {
        if (!element || !path) return '';
        return path.split('.').reduce((acc, key) => acc?.[key], element);
    }

    sortData(sortEvent: Sort): void {
        this.sort.emit(sortEvent);
    }
}
