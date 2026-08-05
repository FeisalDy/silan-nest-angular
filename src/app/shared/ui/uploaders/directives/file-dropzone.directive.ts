import { Directive, HostListener, input, output, signal } from '@angular/core';

/**
 * Directive that transforms any container element into an accessible HTML5 drag-and-drop target.
 * Prevents default browser navigation and emits extracted File objects upon drop.
 */
@Directive({
    selector: '[appFileDropzone]',
    standalone: true,
    host: {
        '[class.dropzone-active]': 'isDragOver()',
        '[class.dropzone-disabled]': 'disabled()',
        '[attr.aria-disabled]': 'disabled()',
    },
})
export class FileDropzoneDirective {
    /** Enables or disables drag-and-drop interactions */
    readonly disabled = input<boolean>(false);

    /** Emitted when valid files are dropped onto the element */
    readonly filesDropped = output<File[]>();

    /** Signal indicating whether a drag item is currently hovering over the element */
    readonly isDragOver = signal<boolean>(false);

    private dragCounter = 0;

    @HostListener('dragenter', ['$event'])
    onDragEnter(event: DragEvent): void {
        if (this.disabled()) {
            return;
        }
        this.preventDefaults(event);
        this.dragCounter++;
        if (event.dataTransfer) {
            event.dataTransfer.dropEffect = 'copy';
        }
        this.isDragOver.set(true);
    }

    @HostListener('dragover', ['$event'])
    onDragOver(event: DragEvent): void {
        if (this.disabled()) {
            return;
        }
        this.preventDefaults(event);
        if (event.dataTransfer) {
            event.dataTransfer.dropEffect = 'copy';
        }
        if (!this.isDragOver()) {
            this.isDragOver.set(true);
        }
    }

    @HostListener('dragleave', ['$event'])
    onDragLeave(event: DragEvent): void {
        if (this.disabled()) {
            return;
        }
        this.preventDefaults(event);
        this.dragCounter--;
        if (this.dragCounter <= 0) {
            this.dragCounter = 0;
            this.isDragOver.set(false);
        }
    }

    @HostListener('drop', ['$event'])
    onDrop(event: DragEvent): void {
        if (this.disabled()) {
            return;
        }
        this.preventDefaults(event);
        this.dragCounter = 0;
        this.isDragOver.set(false);

        const dataTransfer = event.dataTransfer;
        if (!dataTransfer || !dataTransfer.files || dataTransfer.files.length === 0) {
            return;
        }

        const filesArray = Array.from(dataTransfer.files);
        this.filesDropped.emit(filesArray);
    }

    private preventDefaults(event: Event): void {
        event.preventDefault();
        event.stopPropagation();
    }
}
