import {
    ChangeDetectionStrategy,
    Component,
    input,
    output,
    signal,
    viewChild,
} from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { UploadError, UploadFile } from '../../models';
import { FileValidatorUtility } from '../../services';
import { FileDropzoneComponent } from '../file-dropzone/file-dropzone.component';
import { FileListComponent } from '../file-list/file-list.component';
@Component({
    selector: 'app-file-upload',
    imports: [FileDropzoneComponent, FileListComponent, MatIconModule],
    templateUrl: './file-upload.component.html',
    styleUrl: './file-upload.component.scss',
})
export class FileUploadComponent {
    private readonly dropzone = viewChild(FileDropzoneComponent);
    readonly required = input(false);
    readonly invalid = input(false);
    readonly label = input<string>('Drag and drop files here or click to browse');

    /** Allowed MIME types / file extensions (e.g., ".epub,.zip") */
    readonly accept = input<string>('*');

    /** Multiple file selection flag */
    readonly multiple = input<boolean>(false);

    /** Maximum file size limit in bytes */
    readonly maxSize = input<number | undefined>(undefined);

    /** Maximum allowed files in list */
    readonly maxFiles = input<number | undefined>(undefined);

    /** Disabled UI interaction flag */
    readonly disabled = input<boolean>(false);

    /** Active file list passed down from the feature state store */
    readonly files = input<UploadFile[]>([]);

    /** Emitted when valid files pass client-side validation and are ready to be queued/uploaded */
    readonly filesSelected = output<File[]>();

    /** Emitted when client-side validation fails */
    readonly validationError = output<UploadError>();

    /** Emitted when a user requests a retry for a failed upload */
    readonly retry = output<string>();

    /** Emitted when a user cancels an active upload request */
    readonly cancel = output<string>();

    /** Emitted when a user removes a file entry */
    readonly remove = output<string>();

    /** Signal holding the most recent validation error for display */
    readonly lastValidationError = signal<UploadError | null>(null);

    /**
     * Internal handler for processing selected or dropped native files.
     */
    onFilesReceived(incomingFiles: File[]): void {
        this.lastValidationError.set(null);

        const validationResult = FileValidatorUtility.validateFiles(incomingFiles, {
            accept: this.accept(),
            maxSize: this.maxSize(),
            maxFiles: this.maxFiles(),
            currentFileCount: this.files().length,
        });

        if (validationResult.errors.length > 0) {
            const firstError = validationResult.errors[0];
            this.lastValidationError.set(firstError);
            this.validationError.emit(firstError);
        }

        if (validationResult.validFiles.length > 0) {
            this.filesSelected.emit(validationResult.validFiles);
        }
    }

    focus(): void {
        this.dropzone()?.focus();
    }
}
