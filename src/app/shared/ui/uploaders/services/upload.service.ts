import { HttpClient, HttpEvent, HttpEventType, HttpRequest } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, Subject, Subscription } from 'rxjs';
import { UploadError, UploadFile, UploadProgress } from '../models';

/**
 * Generic core upload service for orchestrating HTTP uploads, cancellation, and progress calculations.
 * Features pass their target URL and FormData to execute generic uploads without coupling the uploader UI.
 */
@Injectable({
    providedIn: 'root',
})
export class UploadService {
    private readonly http = inject(HttpClient);
    private readonly activeUploads = new Map<string, Subscription>();

    /**
     * Uploads a file to a designated HTTP endpoint and returns real-time updates.
     */
    uploadFile(
        fileId: string,
        file: File,
        url: string,
        fieldName = 'file',
        additionalData?: Record<string, string | Blob>,
    ): Observable<{ progress?: UploadProgress; remoteUrl?: string; error?: UploadError }> {
        return new Observable((observer) => {
            const formData = new FormData();
            formData.append(fieldName, file, file.name);

            if (additionalData) {
                Object.entries(additionalData).forEach(([key, value]) => {
                    formData.append(key, value);
                });
            }

            const req = new HttpRequest('POST', url, formData, {
                reportProgress: true,
            });

            const startTime = Date.now();

            const subscription = this.http.request<unknown>(req).subscribe({
                next: (event: HttpEvent<unknown>) => {
                    if (event.type === HttpEventType.UploadProgress) {
                        const total = event.total ?? file.size;
                        const loaded = event.loaded;
                        const percentage = Math.round((100 * loaded) / total);

                        const elapsedTime = (Date.now() - startTime) / 1000;
                        const speedBytesPerSecond =
                            elapsedTime > 0 ? Math.round(loaded / elapsedTime) : 0;
                        const remainingBytes = total - loaded;
                        const estimatedRemainingSeconds =
                            speedBytesPerSecond > 0
                                ? Math.round(remainingBytes / speedBytesPerSecond)
                                : 0;

                        const progress: UploadProgress = {
                            percentage,
                            bytesTransferred: loaded,
                            totalBytes: total,
                            speedBytesPerSecond,
                            estimatedRemainingSeconds,
                        };

                        observer.next({ progress });
                    } else if (event.type === HttpEventType.Response) {
                        const body = event.body as { url?: string; id?: string } | null;
                        const remoteUrl = body?.url ?? body?.id ?? '';
                        observer.next({
                            progress: {
                                percentage: 100,
                                bytesTransferred: file.size,
                                totalBytes: file.size,
                            },
                            remoteUrl,
                        });
                        observer.complete();
                        this.activeUploads.delete(fileId);
                    }
                },
                error: (err: unknown) => {
                    const uploadError: UploadError = {
                        code: 'HTTP_ERROR',
                        message:
                            err instanceof Error
                                ? err.message
                                : 'Upload failed due to network error.',
                        details: { rawError: err },
                    };
                    observer.next({ error: uploadError });
                    observer.complete();
                    this.activeUploads.delete(fileId);
                },
            });

            this.activeUploads.set(fileId, subscription);

            return () => {
                subscription.unsubscribe();
                this.activeUploads.delete(fileId);
            };
        });
    }

    /**
     * Cancels an ongoing upload by file ID if active.
     */
    cancelUpload(fileId: string): void {
        const subscription = this.activeUploads.get(fileId);
        if (subscription) {
            subscription.unsubscribe();
            this.activeUploads.delete(fileId);
        }
    }

    /**
     * Cancels all currently active HTTP upload requests.
     */
    cancelAll(): void {
        this.activeUploads.forEach((sub) => sub.unsubscribe());
        this.activeUploads.clear();
    }
}
