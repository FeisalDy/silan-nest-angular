import { Column, TableComponent } from '@/app/shared/ui/table/containers/table/table.component';
import { Component, inject, signal, TemplateRef, ViewChild } from '@angular/core';
import { NovelsApiService } from '@/app/core/api/services/novels-api.service';
import { Sort } from '@angular/material/sort';
@Component({
    selector: 'app-novel-list',
    imports: [TableComponent],
    templateUrl: './novel-list.component.html',
    styleUrl: './novel-list.component.scss',
})
export class NovelListComponent {
    novelsApiService = inject(NovelsApiService);
    @ViewChild('createdAtCell') createdAtCell!: TemplateRef<any>;

    sort = signal<{ sortBy?: string; sortOrder?: 'ASC' | 'DESC' }>({});
    page = signal(1);
    take = signal(10);

    dataSource = signal<any[]>([]);
    columns = signal<Column[]>([]);

    constructor() {}

    ngAfterViewInit(): void {
        this.initializeColumns();
        this.loadNovels();
    }

    initializeColumns(): void {
        this.columns.set([
            { field: 'id', label: 'ID' },
            { field: 'title', label: 'Title' },
            { field: 'author.name', label: 'Author' },
            { field: 'createdAt', label: 'Created At', cellRef: this.createdAtCell },
        ]);
    }

    async loadNovels(): Promise<void> {
        try {
            const response = await this.novelsApiService.paginateNovels({
                page: this.page(),
                take: this.take(),
                order: this.sort().sortOrder,
            });
            this.dataSource.set(response.data);
        } catch (error) {
            console.error('Failed to fetch novels:', error);
        }
    }

    onSortTable(sortEvent: Sort): void {
        const sortOrder = sortEvent.direction.toUpperCase() as 'ASC' | 'DESC' | '';

        this.sort.set({
            sortBy: sortEvent.active,
            sortOrder: sortOrder || undefined,
        });

        this.loadNovels();
    }
}
