import { Component, computed, effect, inject } from '@angular/core';
import { JobsStore } from '../jobs.store';
import { ActivatedRoute, Router } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { MatCardModule } from '@angular/material/card';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatChipsModule } from '@angular/material/chips';
import { JobStatus, JobType } from '@/app/core/constants/jobs.constant';
import { JobDto } from '@/app/core/api/models/jobs.model';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';

const PAGE_SIZE_OPTIONS = [1, 10, 25, 50];

@Component({
    selector: 'app-job-list',
    imports: [
        CommonModule,
        MatCardModule,
        MatIconModule,
        MatExpansionModule,
        MatChipsModule,
        MatPaginatorModule,
    ],
    templateUrl: './job-list.component.html',
    styleUrl: './job-list.component.scss',
})
export class JobListComponent {
    readonly JobStatus = JobStatus;

    store = inject(JobsStore);
    #route = inject(ActivatedRoute);
    #router = inject(Router);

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

    readonly pagination = computed(() => {
        return {
            length: this.store.pagination()?.itemCount || 0,
            pageIndex: this.page() - 1,
            pageSize: this.take(),
            pageSizeOptions: PAGE_SIZE_OPTIONS,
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

    pageData(event: PageEvent): void {
        this.#router.navigate([], {
            relativeTo: this.#route,
            queryParams: {
                page: event.pageIndex + 1,
                take: event.pageSize,
            },
            queryParamsHandling: 'merge',
        });
    }

    formatJobType(type: JobType): string {
        return type.replace(/_/g, ' ').toUpperCase();
    }

    hasData(val: unknown): boolean {
        if (!val) return false;
        if (typeof val === 'object' && Object.keys(val).length === 0) return false;
        return true;
    }

    getDisplayTime(job: JobDto): string {
        if (job.status === JobStatus.RUNNING && job.startedAt) {
            return `Started ${this.formatRelativeTime(job.startedAt)}`;
        }
        if (job.completedAt) return this.formatRelativeTime(job.completedAt);
        if (job.failedAt) return this.formatRelativeTime(job.failedAt);
        return this.formatRelativeTime(job.createdAt);
    }

    getEndTimestamp(job: JobDto): string {
        const end = job.completedAt || job.failedAt;
        return end ? new Date(end).toLocaleString() : '-';
    }

    private formatRelativeTime(isoString: string): string {
        const date = new Date(isoString);
        return date.toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
        });
    }
}
