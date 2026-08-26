// @ts-nocheck
import { computed, inject, Injectable, signal } from '@angular/core';
import { ThemePalette } from '@angular/material/core';

import { ImportJobStatusDto } from '../../../core/api/models/novel.models';
import { NovelsApiService } from '../../../core/api/services/novels-api.service';

const POLL_INTERVAL_MS = 5000;

@Injectable({ providedIn: 'root' })
export class AdminImportQueueStore {
    private readonly novelsApi = inject(NovelsApiService);
    private pollTimer: ReturnType<typeof setInterval> | null = null;

    readonly jobs = signal<ImportJobStatusDto[]>([]);
    readonly isPolling = signal(false);
    readonly error = signal<string | null>(null);

    readonly hasActiveImports = computed(() =>
        this.jobs().some((job) => job.status === 'queued' || job.status === 'processing'),
    );

    async trackJob(jobId: string): Promise<void> {
        const normalizedJobId = jobId.trim();

        if (!normalizedJobId) {
            return;
        }

        const existingJob = this.jobs().find((job) => job.jobId === normalizedJobId);

        if (!existingJob) {
            this.jobs.update((jobs) => [
                {
                    jobId: normalizedJobId,
                    status: 'queued',
                    progress: 0,
                },
                ...jobs,
            ]);
        }

        await this.refreshJob(normalizedJobId);
        this.syncPollingState();
    }

    removeJob(jobId: string): void {
        this.jobs.update((jobs) => jobs.filter((job) => job.jobId !== jobId));
        this.syncPollingState();
    }

    clearCompleted(): void {
        this.jobs.update((jobs) => jobs.filter((job) => job.status !== 'completed'));
        this.syncPollingState();
    }

    progressBarColor(status: ImportJobStatusDto['status']): ThemePalette {
        if (status === 'failed') {
            return 'warn';
        }

        if (status === 'processing') {
            return 'primary';
        }

        if (status === 'queued') {
            return 'accent';
        }

        return 'primary';
    }

    private startPolling(): void {
        if (this.pollTimer) {
            return;
        }

        this.pollTimer = setInterval(() => {
            void this.pollOnce();
        }, POLL_INTERVAL_MS);

        this.isPolling.set(true);
    }

    private stopPolling(): void {
        if (!this.pollTimer) {
            return;
        }

        clearInterval(this.pollTimer);
        this.pollTimer = null;
        this.isPolling.set(false);
    }

    private async pollOnce(): Promise<void> {
        const activeJobs = this.jobs().filter(
            (job) => job.status === 'queued' || job.status === 'processing',
        );

        if (activeJobs.length === 0) {
            this.stopPolling();
            return;
        }

        await Promise.all(activeJobs.map((job) => this.refreshJob(job.jobId)));
        this.syncPollingState();
    }

    private async refreshJob(jobId: string): Promise<void> {
        try {
            const status = await this.novelsApi.getImportJobStatus(jobId);
            this.error.set(null);
            this.upsertJob(status);
        } catch {
            this.error.set('Unable to refresh import queue status.');
        }
    }

    private upsertJob(nextStatus: ImportJobStatusDto): void {
        this.jobs.update((jobs) => {
            const index = jobs.findIndex((job) => job.jobId === nextStatus.jobId);

            if (index === -1) {
                return [nextStatus, ...jobs];
            }

            const nextJobs = [...jobs];
            nextJobs[index] = nextStatus;
            return nextJobs;
        });
    }

    private syncPollingState(): void {
        if (this.hasActiveImports()) {
            this.startPolling();
            return;
        }

        this.stopPolling();
    }
}
