import { FileUploadComponent } from '@/app/shared/ui/uploaders/components/file-upload/file-upload.component';
import { UploadFile, type UploadStatus } from '@/app/shared/ui/uploaders';
import { Component, signal } from '@angular/core';

@Component({
    selector: 'app-upload-novel',
    imports: [FileUploadComponent],
    templateUrl: './upload-novel.component.html',
    styleUrl: './upload-novel.component.scss',
})
export class UploadNovelComponent {
    loading = signal(false);
    uploads = signal<UploadFile[]>([]);

    onFilesSelected(files: File[]): void {
        const newUploads: UploadFile[] = files.map((file) => ({
            id: crypto.randomUUID(),
            nativeFile: file,
            name: file.name,
            size: file.size,
            type: file.type,
            status: 'pending' as UploadStatus,
            progress: {
                percentage: 0,
                loadedBytes: 0,
                totalBytes: file.size,
                bytesTransferred: 0,
            },
        }));

        this.uploads.update((current) => [...current, ...newUploads]);
    }

    removeFile(id: string): void {
        this.uploads.update((files) => files.filter((file) => file.id !== id));
    }
}
