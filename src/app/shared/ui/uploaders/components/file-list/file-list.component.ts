import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { UploadFile } from '../../models';
import { FileValidatorUtility } from '../../services';
import { UploadProgressComponent } from '../upload-progress/upload-progress.component';
@Component({
    selector: 'app-file-list',
    imports: [MatIconModule, MatButtonModule, MatTooltipModule, UploadProgressComponent],
    templateUrl: './file-list.component.html',
    styleUrl: './file-list.component.scss',
})
export class FileListComponent {
    readonly files = input<UploadFile[]>([]);

    /** Controls whether actions are disabled */
    readonly disabled = input<boolean>(false);

    /** Emitted when the user requests a retry for a failed file */
    readonly retry = output<string>();

    /** Emitted when the user cancels an in-progress file upload */
    readonly cancel = output<string>();

    /** Emitted when the user removes a file from the list */
    readonly remove = output<string>();

    formatBytes(bytes: number): string {
        return FileValidatorUtility.formatBytes(bytes);
    }
}
