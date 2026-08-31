import { JobDto, JobListQuery } from '@/app/core/api/models/jobs.model';
import { JobsApiService } from '@/app/core/api/services/jobs-api.service';
import { PaginationMeta } from '@/app/shared/models/pagination.model';
import { HttpErrorResponse } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';

@Injectable()
export class JobsStore {
    readonly #jobsApiService = inject(JobsApiService);

    readonly jobs = signal<JobDto[]>([]);
    readonly loading = signal(false);
    readonly error = signal<HttpErrorResponse | null>(null);
    readonly pagination = signal<PaginationMeta | null>(null);

    #lastQuery: JobListQuery = {};
    loadJobs(query: JobListQuery) {
        this.#lastQuery = query;
        this.loading.set(true);
        this.error.set(null);

        this.#jobsApiService.list(query).subscribe({
            next: (jobs) => {
                this.jobs.set(jobs.data);
                this.pagination.set(jobs.meta);
            },
            error: (error: HttpErrorResponse) => this.error.set(error),
            complete: () => this.loading.set(false),
        });
    }
}
