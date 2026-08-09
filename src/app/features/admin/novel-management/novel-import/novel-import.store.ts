import { Injectable, computed, inject, signal } from '@angular/core';
import { finalize } from 'rxjs/operators';

import { ChapterPreviewDto } from '@/app/core/api/models/jobs.model';
import { JobsApiService } from '@/app/core/api/services/jobs-api.service';
import { toSignal } from '@angular/core/rxjs-interop';

@Injectable()
export class NovelImportStore {
    private readonly jobsApiService = inject(JobsApiService);

    private readonly _loadingPreview = signal(false);
    readonly loadingPreview = this._loadingPreview.asReadonly();

    private readonly _previewCompleted = signal(false);
    readonly previewCompleted = this._previewCompleted.asReadonly();

    private readonly _isSubmitting = signal(false);
    readonly isSubmitting = this._isSubmitting.asReadonly();

    private readonly _chapters = signal<ChapterPreviewDto[]>([]);
    readonly chapters = this._chapters.asReadonly();

    private readonly _jobId = signal<string | null>(null);
    readonly jobId = this._jobId.asReadonly();

    private readonly _previewErrorMessage = signal<string | null>(null);
    readonly previewErrorMessage = this._previewErrorMessage.asReadonly();

    private readonly _submitErrorMessage = signal<string | null>(null);
    readonly submitErrorMessage = this._submitErrorMessage.asReadonly();

    private readonly _isSubmitSuccess = signal<boolean | null>(null);
    readonly isSubmitSuccess = this._isSubmitSuccess.asReadonly();

    readonly formats = toSignal(this.jobsApiService.getFormatIds(), {
        initialValue: [],
    });

    readonly canPreview = computed(() => !this._loadingPreview() && !this._isSubmitting());

    readonly canSubmit = computed(
        () => this._previewCompleted() && !this._isSubmitting() && !this._loadingPreview(),
    );

    preview(file: File, formatId?: string | null): void {
        if (this._loadingPreview() || this._isSubmitting()) {
            return;
        }

        this._previewErrorMessage.set(null);
        this._loadingPreview.set(true);
        this._previewCompleted.set(false);
        this._chapters.set([]);

        this.jobsApiService
            .previewImportNovel({
                file,
                formatId: formatId ?? undefined,
            })
            .pipe(
                finalize(() => {
                    this._loadingPreview.set(false);
                }),
            )
            .subscribe({
                next: (response) => {
                    this._previewErrorMessage.set(null);
                    this._chapters.set(response.parsedNovel.chapters);
                    this._previewCompleted.set(true);
                },
                error: (error) => {
                    this._previewCompleted.set(false);
                    this._chapters.set([]);
                    this._previewErrorMessage.set(this.getErrorMessage(error, 'preview'));
                },
            });
    }

    submit(file: File, formatId?: string | null) {
        if (!this.canSubmit()) {
            return;
        }

        this._submitErrorMessage.set(null);
        this._isSubmitting.set(true);
        this._jobId.set(null);

        this.jobsApiService
            .importNovel({
                file,
                formatId: formatId ?? undefined,
            })
            .pipe(
                finalize(() => {
                    this._isSubmitting.set(false);
                }),
            )
            .subscribe({
                next: (response) => {
                    this._jobId.set(response.jobId);
                    this._submitErrorMessage.set(null);
                    this._isSubmitSuccess.set(true);
                    this.resetPreview();
                },
                error: (err) => {
                    this._submitErrorMessage.set(this.getErrorMessage(err, 'submit'));
                    this._isSubmitSuccess.set(false);
                },
            });
    }

    resetPreview(): void {
        this._previewCompleted.set(false);
        this._chapters.set([]);
        this._previewErrorMessage.set(null);
    }

    reset(): void {
        this._loadingPreview.set(false);
        this._previewCompleted.set(false);
        this._isSubmitting.set(false);
        this._chapters.set([]);
        this._previewErrorMessage.set(null);
        this._submitErrorMessage.set(null);
        this._jobId.set(null);
    }

    private getErrorMessage(error: unknown, context: 'preview' | 'submit'): string {
        if (error && typeof error === 'object' && 'error' in error) {
            const httpError = error as { error?: { message?: string } };
            if (httpError.error?.message) {
                return httpError.error.message;
            }
        }

        if (error instanceof Error) {
            return error.message;
        }

        return context === 'preview'
            ? 'Failed to preview the novel. Please try again.'
            : 'Failed to submit the novel. Please try again.';
    }
}
