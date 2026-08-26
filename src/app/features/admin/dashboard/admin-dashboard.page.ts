import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatProgressBarModule } from '@angular/material/progress-bar';

import { AuthStateService } from '../../../core/auth/auth-state.service';
import { ImportParserSource } from '../../../core/api/models/novel.models';
import { NovelsApiService } from '../../../core/api/services/novels-api.service';
import { SepiaButtonComponent } from '../../../shared/ui/button/sepia-button.component';
import { SepiaCardComponent } from '../../../shared/ui/card/sepia-card.component';
import { SepiaInputComponent } from '../../../shared/ui/input/sepia-input.component';
import { AdminImportQueueStore } from './admin-import-queue.store';

@Component({
    selector: 'app-admin-dashboard-page',
    imports: [
        ReactiveFormsModule,
        MatProgressBarModule,
        SepiaButtonComponent,
        SepiaCardComponent,
        SepiaInputComponent,
    ],
    templateUrl: './admin-dashboard.page.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminDashboardPage {
    private readonly authState = inject(AuthStateService);
    private readonly novelsApi = inject(NovelsApiService);
    readonly queueStore = inject(AdminImportQueueStore);

    readonly jobIdControl = new FormControl('', { nonNullable: true });
    readonly parserControl = new FormControl<ImportParserSource>('source-a', { nonNullable: true });
    readonly parserSources: ImportParserSource[] = ['source-a', 'source-b'];

    readonly selectedFile = signal<File | null>(null);
    readonly selectedFileName = signal<string | null>(null);
    readonly isDragActive = signal(false);
    readonly isSubmittingImport = signal(false);
    readonly importMessage = signal<string | null>(null);

    isAdmin(): boolean {
        const role = this.authState.currentUser()?.role;
        return role === 'ADMIN' || role === 'EDITOR';
    }

    trackJob(event: Event): void {
        event.preventDefault();

        const jobId = this.jobIdControl.getRawValue();
        this.jobIdControl.setValue('');
        void this.queueStore.trackJob(jobId);
    }

    onFileSelected(event: Event): void {
        const target = event.target as HTMLInputElement;
        const file = target.files?.item(0) ?? null;
        this.setSelectedFile(file);
    }

    onDragOver(event: DragEvent): void {
        event.preventDefault();
        this.isDragActive.set(true);
    }

    onDragLeave(event: DragEvent): void {
        event.preventDefault();
        this.isDragActive.set(false);
    }

    onDrop(event: DragEvent): void {
        event.preventDefault();
        this.isDragActive.set(false);
        const file = event.dataTransfer?.files?.item(0) ?? null;
        this.setSelectedFile(file);
    }

    async submitImport(): Promise<void> {
        const file = this.selectedFile();

        if (!file) {
            return;
        }

        this.isSubmittingImport.set(true);
        this.importMessage.set(null);

        // try {
        //     const response = await this.novelsApi.importNovel(
        //         file,
        //         this.parserControl.getRawValue(),
        //     );

        //     if (response.jobId) {
        //         await this.queueStore.trackJob(response.jobId);
        //         this.importMessage.set(`Import queued. Job ID: ${response.jobId}`);
        //     } else {
        //         this.importMessage.set(
        //             response.message ?? 'Import submitted. Track the job when ID is available.',
        //         );
        //     }

        //     this.setSelectedFile(null);
        // } catch {
        //     this.importMessage.set('Import request failed. Please try again.');
        // } finally {
        //     this.isSubmittingImport.set(false);
        // }
    }

    private setSelectedFile(file: File | null): void {
        if (file && !file.name.toLowerCase().endsWith('.txt')) {
            this.importMessage.set('Only .txt files are supported for import.');
            return;
        }

        this.selectedFile.set(file);
        this.selectedFileName.set(file?.name ?? null);
    }
}
