import { DecimalPipe } from '@angular/common';
import { Component, effect, ElementRef, inject, signal, viewChild } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import { MatTooltipModule } from '@angular/material/tooltip';
import { UploadFile } from '@/app/shared/ui/uploaders';
import { FileUploadComponent } from '@/app/shared/ui/uploaders/components/file-upload/file-upload.component';
import { ConfirmationComponent } from '@/app/shared/ui/popups/confirmation/confirmation.component';
import { NovelImportStore } from './novel-import.store';
import { BreadcrumbComponent } from '@/app/shared/ui/breadcrumb/breadcrumb.component';
import { routes } from '@/app/core/constants/routes.constant';
@Component({
    selector: 'app-novel-import',
    standalone: true,
    imports: [
        DecimalPipe,
        FileUploadComponent,
        ReactiveFormsModule,
        MatButtonModule,
        MatExpansionModule,
        MatFormFieldModule,
        MatIconModule,
        MatInputModule,
        MatProgressSpinnerModule,
        MatSelectModule,
        MatTooltipModule,
        BreadcrumbComponent,
    ],
    providers: [NovelImportStore],
    templateUrl: './novel-import.component.html',
    styleUrl: './novel-import.component.scss',
})
export class NovelImportComponent {
    routes = routes;
    private readonly fileUpload = viewChild(FileUploadComponent);
    previewBtn = viewChild('previewBtn', { read: ElementRef });
    readonly store = inject(NovelImportStore);
    private readonly dialog = inject(MatDialog);

    readonly uploads = signal<UploadFile[]>([]);

    readonly fileFieldInvalid = signal(false);
    readonly previewRequiredHint = signal(false);

    readonly novelForm = new FormGroup({
        file: new FormControl<File | null>(null),
        formatId: new FormControl<string | null>(null),
    });

    constructor() {
        effect(() => {
            const submitFormSuccess = this.store.isSubmitSuccess();
            if (submitFormSuccess) {
                this.novelForm.reset();
                this.uploads.set([]);
            }
        });
    }

    onFilesSelected(files: File[]): void {
        const file = files[0];
        if (!file) return;

        this.fileFieldInvalid.set(false);

        this.novelForm.patchValue({ file });
        this.store.resetPreview();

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
        this.store.resetPreview();
    }

    preview(): void {
        const file = this.novelForm.controls.file.value;

        if (!file) {
            this.fileFieldInvalid.set(true);
            this.fileUpload()?.focus();
            return;
        }

        this.fileFieldInvalid.set(false);
        const formatId = this.novelForm.controls.formatId.value;
        this.store.preview(file, formatId);
    }

    onSubmit(): void {
        if (!this.store.canSubmit()) {
            this.previewRequiredHint.set(true);
            this.previewBtn()?.nativeElement?.focus();
            return;
        }

        this.previewRequiredHint.set(false);

        const file = this.novelForm.controls.file.value;
        if (!file) {
            this.fileFieldInvalid.set(true);
            return;
        }

        const formatId = this.novelForm.controls.formatId.value;
        const dialogRef = this.dialog.open(ConfirmationComponent);

        dialogRef.afterClosed().subscribe((confirmed: boolean) => {
            if (!confirmed) return;
            this.store.submit(file, formatId);
        });
    }

    getWordCount(content: string): number {
        if (!content) {
            return 0;
        }

        return content.trim().split(/\s+/).filter(Boolean).length;
    }

    formatChapterNumber(chapter: {
        volumeNumber?: number | null;
        chapterNumber: number;
        chapterSubNumber?: number | null;
    }): string {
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
