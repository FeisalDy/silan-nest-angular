import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { UploadProgress, UploadStatus } from '../../models';
import { FileValidatorUtility } from '../../services';

@Component({
    selector: 'app-upload-progress',
    imports: [MatProgressBarModule],
    templateUrl: './upload-progress.component.html',
    styleUrl: './upload-progress.component.scss',
})
export class UploadProgressComponent {
    /** Current progress details */
    readonly progress = input<UploadProgress | undefined>(undefined);

    /** Current file lifecycle status */
    readonly status = input<UploadStatus>('idle');

    /** Calculated percentage value */
    readonly percentage = computed(() => {
        const prg = this.progress();
        if (!prg) return 0;
        return Math.min(100, Math.max(0, prg.percentage));
    });

    /** Formatted string with transferred bytes, total size, speed, and remaining time */
    readonly detailsText = computed(() => {
        const prg = this.progress();
        if (!prg) return '';

        const transferred = FileValidatorUtility.formatBytes(prg.bytesTransferred);
        const total = FileValidatorUtility.formatBytes(prg.totalBytes);
        let text = `${transferred} / ${total}`;

        if (prg.speedBytesPerSecond && prg.speedBytesPerSecond > 0) {
            const speed = FileValidatorUtility.formatBytes(prg.speedBytesPerSecond);
            text += ` (${speed}/s)`;
        }

        return text;
    });
}
