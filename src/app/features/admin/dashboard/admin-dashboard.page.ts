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
  template: `
    <main class="page-shell">
      @if (!isAdmin()) {
        <app-sepia-card title="Admin Queue" subtitle="Restricted area">
          <p>Queue monitor is only visible to admin or editor users.</p>
        </app-sepia-card>
      } @else {
        <app-sepia-card title="Admin Dashboard" subtitle="Import novels and monitor parser jobs." variant="subtle">
          <section class="admin-overview">
            <p>Polling: <strong>{{ queueStore.isPolling() ? 'Active (5s)' : 'Idle' }}</strong></p>
            <p>Tracked jobs: <strong>{{ queueStore.jobs().length }}</strong></p>
          </section>
        </app-sepia-card>

        <section class="admin-grid mt-6">
          <app-sepia-card title="Import Novel" subtitle="Drop a .txt file and select a parser source.">
            <section
              class="import-dropzone"
              [class.import-dropzone-active]="isDragActive()"
              (dragover)="onDragOver($event)"
              (dragleave)="onDragLeave($event)"
              (drop)="onDrop($event)"
            >
              <p>{{ selectedFileName() || 'Drop .txt file here or choose from disk' }}</p>
              <input type="file" accept=".txt" (change)="onFileSelected($event)" />
            </section>

            <label class="form-stack mt-3">
              <span>Parser Source</span>
              <select [formControl]="parserControl" class="parser-select">
                @for (source of parserSources; track source) {
                  <option [value]="source">{{ source }}</option>
                }
              </select>
            </label>

            <div class="mt-4">
              <app-sepia-button
                label="Upload and Import"
                [loading]="isSubmittingImport()"
                [disabled]="!selectedFile() || isSubmittingImport()"
                (pressed)="submitImport()"
              />
            </div>

            @if (importMessage()) {
              <p class="mt-3" aria-live="polite">{{ importMessage() }}</p>
            }
          </app-sepia-card>

          <app-sepia-card title="Queue Controls" subtitle="Track and clean up active jobs." variant="subtle">
            <form class="form-stack" (submit)="trackJob($event)">
              <app-sepia-input
                label="Import Job ID"
                placeholder="paste-job-id"
                autocomplete="off"
                [formControl]="jobIdControl"
              />
              <div class="reader-toolbar">
                <app-sepia-button label="Track Job" type="submit" />
                <app-sepia-button
                  label="Clear Completed"
                  variant="secondary"
                  [disabled]="!queueStore.jobs().length"
                  (pressed)="queueStore.clearCompleted()"
                />
              </div>
            </form>
          </app-sepia-card>
        </section>

        <app-sepia-card title="Import Queue Monitor" subtitle="Tracks active import jobs in real time." class="mt-6">
          @if (queueStore.error()) {
            <p class="error-text mt-2" aria-live="polite">{{ queueStore.error() }}</p>
          }

          <section class="mt-4 grid gap-3">
            @for (job of queueStore.jobs(); track job.jobId) {
              <article class="admin-job-card">
                <div class="admin-job-head">
                  <h3>{{ job.jobId }}</h3>
                  <span class="admin-job-status">{{ job.status }}</span>
                </div>

                <mat-progress-bar
                  mode="determinate"
                  [value]="job.progress"
                  [color]="queueStore.progressBarColor(job.status)"
                />

                <p class="mt-2">Progress: {{ job.progress }}%</p>

                @if (job.message) {
                  <p>{{ job.message }}</p>
                }

                <div class="mt-3">
                  <app-sepia-button
                    label="Remove"
                    variant="ghost"
                    (pressed)="queueStore.removeJob(job.jobId)"
                  />
                </div>
              </article>
            } @empty {
              <p class="state-note">No tracked import jobs yet.</p>
            }
          </section>
        </app-sepia-card>
      }
    </main>
  `,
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

    try {
      const response = await this.novelsApi.importNovel(file, this.parserControl.getRawValue());

      if (response.jobId) {
        await this.queueStore.trackJob(response.jobId);
        this.importMessage.set(`Import queued. Job ID: ${response.jobId}`);
      } else {
        this.importMessage.set(response.message ?? 'Import submitted. Track the job when ID is available.');
      }

      this.setSelectedFile(null);
    } catch {
      this.importMessage.set('Import request failed. Please try again.');
    } finally {
      this.isSubmittingImport.set(false);
    }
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

