import { TestBed } from '@angular/core/testing';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { NovelsApiService } from '../../../core/api/services/novels-api.service';
import { AdminImportQueueStore } from './admin-import-queue.store';

describe('AdminImportQueueStore', () => {
    afterEach(() => {
        vi.useRealTimers();
    });

    it('starts polling for active imports and stops when completed', async () => {
        vi.useFakeTimers();

        const getImportJobStatus = vi
            .fn()
            .mockResolvedValueOnce({
                jobId: 'job-1',
                status: 'processing',
                progress: 20,
            })
            .mockResolvedValueOnce({
                jobId: 'job-1',
                status: 'completed',
                progress: 100,
            });

        await TestBed.configureTestingModule({
            providers: [
                AdminImportQueueStore,
                {
                    provide: NovelsApiService,
                    useValue: {
                        getImportJobStatus,
                    },
                },
            ],
        }).compileComponents();

        const store = TestBed.inject(AdminImportQueueStore);

        await store.trackJob('job-1');
        expect(store.isPolling()).toBe(true);
        expect(getImportJobStatus).toHaveBeenCalledTimes(1);

        await vi.advanceTimersByTimeAsync(5000);

        expect(getImportJobStatus).toHaveBeenCalledTimes(2);
        expect(store.jobs()[0]?.status).toBe('completed');
        expect(store.isPolling()).toBe(false);
    });

    it('maps status to progress bar color as required', async () => {
        await TestBed.configureTestingModule({
            providers: [
                AdminImportQueueStore,
                {
                    provide: NovelsApiService,
                    useValue: {
                        getImportJobStatus: vi.fn(),
                    },
                },
            ],
        }).compileComponents();

        const store = TestBed.inject(AdminImportQueueStore);

        expect(store.progressBarColor('failed')).toBe('warn');
        expect(store.progressBarColor('processing')).toBe('primary');
        expect(store.progressBarColor('queued')).toBe('accent');
    });
});
