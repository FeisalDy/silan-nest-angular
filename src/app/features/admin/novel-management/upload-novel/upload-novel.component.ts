import { Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';

import { ChapterPreviewDto } from '@/app/core/api/models/jobs.model';
import { JobsApiService } from '@/app/core/api/services/jobs-api.service';
import { UploadFile } from '@/app/shared/ui/uploaders';
import { FileUploadComponent } from '@/app/shared/ui/uploaders/components/file-upload/file-upload.component';
import { DecimalPipe } from '@angular/common';
import { toSignal } from '@angular/core/rxjs-interop';
import { MatSelectModule } from '@angular/material/select';
import { finalize } from 'rxjs/operators';

@Component({
    selector: 'app-upload-novel',
    standalone: true,
    imports: [
        FileUploadComponent,
        ReactiveFormsModule,
        MatFormFieldModule,
        MatExpansionModule,
        MatIconModule,
        MatInputModule,
        MatButtonModule,
        MatProgressSpinnerModule,
        MatTooltipModule,
        DecimalPipe,
        MatSelectModule,
    ],
    templateUrl: './upload-novel.component.html',
    styleUrl: './upload-novel.component.scss',
})
export class UploadNovelComponent {
    private readonly jobApiService = inject(JobsApiService);

    readonly loadingPreview = signal(false);
    readonly previewCompleted = signal(false);
    readonly isSubmitting = signal(false);

    formats = toSignal(this.jobApiService.getFormatIds(), { initialValue: [] });
    readonly uploads = signal<UploadFile[]>([]);
    readonly chapters = signal<ChapterPreviewDto[]>([]);

    readonly novelForm = new FormGroup({
        file: new FormControl<File | null>(null),
        formatId: new FormControl<string | null>(null),
    });

    onFilesSelected(files: File[]): void {
        const file = files[0];
        if (!file) return;

        this.novelForm.patchValue({ file });
        this.previewCompleted.set(false);
        this.chapters.set([]);

        this.uploads.set([
            {
                id: crypto.randomUUID(),
                nativeFile: file,
                name: file.name,
                size: file.size,
                type: file.type,
                status: 'idle',
            },
        ]);
    }

    removeFile(): void {
        this.uploads.set([]);
        this.novelForm.patchValue({ file: null });
        this.chapters.set([]);
        this.previewCompleted.set(false);
    }

    getFormatIds() {
        return this.jobApiService.getFormatIds();
    }

    preview(): void {
        const file = this.novelForm.value.file;
        if (!file) return;

        this.loadingPreview.set(true);

        this.jobApiService
            .previewImportNovel({
                file,
                formatId: this.novelForm.value.formatId ?? undefined,
            })
            .pipe(finalize(() => this.loadingPreview.set(false)))
            .subscribe({
                next: (res) => {
                    this.chapters.set(res.parsedNovel.chapters);
                    this.previewCompleted.set(true);
                },
                error: () => {
                    this.previewCompleted.set(false);
                },
            });
    }

    submit(): void {
        if (!this.previewCompleted() || this.isSubmitting()) return;

        this.isSubmitting.set(true);
        // Execute import API call here...
    }

    getWordCount(content: string): number {
        if (!content) return 0;
        return content.trim().split(/\s+/).filter(Boolean).length;
    }

    formatChapterNumber(chapter: ChapterPreviewDto): string {
        const parts: string[] = [];

        if (chapter.volumeNumber) {
            parts.push(`Vol. ${chapter.volumeNumber}`);
        }

        let chapterLabel = `Chapter ${chapter.chapterNumber}`;
        if (chapter.chapterSubNumber) {
            chapterLabel += `.${chapter.chapterSubNumber}`;
        }
        parts.push(chapterLabel);

        return parts.join(', ');
    }
}
