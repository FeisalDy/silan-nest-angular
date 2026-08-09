import {
    ChangeDetectionStrategy,
    Component,
    ElementRef,
    ViewChild,
    computed,
    input,
    output,
    signal,
    viewChild,
} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { FileDropzoneDirective } from '../../directives';
import { FileValidatorUtility } from '../../services';
@Component({
    selector: 'app-file-dropzone',
    imports: [MatIconModule, MatButtonModule, FileDropzoneDirective],
    templateUrl: './file-dropzone.component.html',
    styleUrl: './file-dropzone.component.scss',
})
export class FileDropzoneComponent {
    private readonly fileInputRef = viewChild<ElementRef<HTMLInputElement>>('fileInput');
    private readonly triggerEl = viewChild<ElementRef<HTMLElement>>('trigger');

    readonly forceFocusRing = signal(false);
    readonly required = input(false);
    readonly invalid = input(false);

    /** Main action label */
    readonly label = input<string>('Drag and drop files here or click to browse');

    /** Allowed MIME types / extensions */
    readonly accept = input<string>('*');

    /** Multiple file selection allowed */
    readonly multiple = input<boolean>(false);

    /** Maximum allowed file size in bytes */
    readonly maxSize = input<number | undefined>(undefined);

    /** Disabled state flag */
    readonly disabled = input<boolean>(false);

    /** Emits extracted native File objects when selected or dropped */
    readonly filesSelected = output<File[]>();

    /** Formatted helper text displaying file limits */
    readonly hintText = computed(() => {
        const parts: string[] = [];
        if (this.accept() && this.accept() !== '*') {
            parts.push(`Accepted: ${this.accept()}`);
        }
        if (this.maxSize()) {
            parts.push(`Max size: ${FileValidatorUtility.formatBytes(this.maxSize()!)}`);
        }
        return parts.join(' | ');
    });

    triggerFileInput(): void {
        if (this.disabled()) return;
        this.fileInputRef()?.nativeElement.click();
    }

    onFileSelected(event: Event): void {
        const inputEl = event.target as HTMLInputElement;
        if (inputEl.files && inputEl.files.length > 0) {
            const files = Array.from(inputEl.files);
            this.filesSelected.emit(files);
            inputEl.value = ''; // Reset input to allow re-selecting the same file if needed
        }
    }

    onFilesDropped(files: File[]): void {
        if (files.length > 0) {
            this.filesSelected.emit(files);
        }
    }

    focus(): void {
        const el = this.triggerEl()?.nativeElement;
        if (!el) return;

        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        el.focus({ preventScroll: true }); // avoid double-scroll jump
        this.forceFocusRing.set(true);
    }

    onBlur(): void {
        this.forceFocusRing.set(false);
    }
}
