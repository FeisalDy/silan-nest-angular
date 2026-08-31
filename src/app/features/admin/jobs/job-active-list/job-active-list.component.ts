import { Component, computed, effect, inject, signal, TemplateRef, viewChild } from '@angular/core';
import { JobsStore } from '../jobs.store';
import {
    Column,
    TableCellContext,
    TableComponent,
    TablePagination,
} from '@/app/shared/ui/table/containers/table/table.component';
import { JobDto } from '@/app/core/api/models/jobs.model';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { PageEvent } from '@angular/material/paginator';
import { DatePipe } from '@angular/common';

const PAGE_SIZE_OPTIONS = [10, 25, 50];

@Component({
    selector: 'app-job-active-list',
    imports: [TableComponent, DatePipe],
    templateUrl: './job-active-list.component.html',
    styleUrl: './job-active-list.component.scss',
})
export class JobActiveListComponent {
    store = inject(JobsStore);
    #route = inject(ActivatedRoute);
    #router = inject(Router);
    readonly columns = signal<Column<JobDto>[]>([
        { id: 'type', field: 'type', label: 'Type' },
        { id: 'status', field: 'status', label: 'Status' },
        { id: 'createdAt', field: 'createdAt', label: 'Created At' },
        { id: 'startedAt', field: 'startedAt', label: 'Started At' },
        { id: 'completedAt', field: 'completedAt', label: 'Completed At' },
        { id: 'failedAt', field: 'failedAt', label: 'Failed At' },
        { id: 'attempts', field: 'attempts', label: 'Attempts' },
    ]);

    readonly createdAtCell = viewChild<TemplateRef<any>>('createdAtCell');
    readonly startedAtCell = viewChild<TemplateRef<any>>('startedAtCell');
    readonly completedAtCell = viewChild<TemplateRef<any>>('completedAtCell');
    readonly failedAtCell = viewChild<TemplateRef<any>>('failedAtCell');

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
            this.store.loadJobs({
                page: this.page(),
                take: this.take(),
            });
        });
    }

    ngAfterViewInit() {
        this.columns.update((cols) =>
            cols.map((c) => {
                if (c.id === 'createdAt') return { ...c, cellRef: this.createdAtCell() };
                if (c.id === 'startedAt') return { ...c, cellRef: this.startedAtCell() };
                if (c.id === 'completedAt') return { ...c, cellRef: this.completedAtCell() };
                if (c.id === 'failedAt') return { ...c, cellRef: this.failedAtCell() };
                return c;
            }),
        );
    }

    onPageChange(pageEvent: PageEvent) {
        this.#navigate({
            page: pageEvent.pageIndex + 1,
            take: pageEvent.pageSize,
        });
    }

    #navigate(params: Record<string, string | number | null>) {
        this.#router.navigate([], {
            relativeTo: this.#route,
            queryParams: params,
            queryParamsHandling: 'merge',
        });
    }
}
