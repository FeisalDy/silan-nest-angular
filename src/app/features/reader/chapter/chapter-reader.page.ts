import { ChangeDetectionStrategy, Component, computed, effect, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';

import { ChapterAddress } from '../../../core/api/models/chapter.models';
import { SepiaButtonComponent } from '../../../shared/ui/button/sepia-button.component';
import { SepiaCardComponent } from '../../../shared/ui/card/sepia-card.component';
import { ReaderFeatureStore, ReaderTheme } from './reader-feature.store';

@Component({
  selector: 'app-chapter-reader-page',
  imports: [SepiaButtonComponent, SepiaCardComponent],
  template: `
    <main class="page-shell reader-page-shell">
      <app-sepia-card title="Reader" subtitle="Focus mode for long-form reading">
        @if (store.settingsOpen()) {
          <section class="reader-settings">
            <div class="reader-setting-group">
              <h3>Typography</h3>
              <div class="reader-setting-row">
                <span>Font Size: {{ store.fontSizeLabel() }}</span>
                <div class="reader-toolbar">
                  <app-sepia-button label="A-" variant="ghost" (pressed)="adjustFontSize(-1)" />
                  <app-sepia-button label="A+" variant="ghost" (pressed)="adjustFontSize(1)" />
                </div>
              </div>

              <div class="reader-setting-row">
                <span>Line Height: {{ store.lineHeightLabel() }}</span>
                <div class="reader-toolbar">
                  <app-sepia-button label="Line -" variant="ghost" (pressed)="adjustLineHeight(-0.1)" />
                  <app-sepia-button label="Line +" variant="ghost" (pressed)="adjustLineHeight(0.1)" />
                </div>
              </div>
            </div>

            <div class="reader-setting-group mt-3">
              <h3>Theme</h3>
              <div class="reader-toolbar">
                <app-sepia-button [label]="themeLabel('light')" variant="ghost" (pressed)="setTheme('light')" />
                <app-sepia-button [label]="themeLabel('dark')" variant="ghost" (pressed)="setTheme('dark')" />
                <app-sepia-button [label]="themeLabel('sepia')" variant="ghost" (pressed)="setTheme('sepia')" />
                <app-sepia-button label="Reset" variant="secondary" (pressed)="resetReaderSettings()" />
              </div>
            </div>
          </section>
        }

        @if (store.isLoading()) {
          <p class="mt-4 state-note" aria-live="polite">Loading chapter...</p>
        } @else if (store.error()) {
          <p class="error-text mt-4" aria-live="polite">{{ store.error() }}</p>
        } @else if (store.activeChapter(); as chapter) {
          <article
            class="reader-content mt-4"
            [class.reader-theme-light]="store.activeTheme() === 'light'"
            [class.reader-theme-dark]="store.activeTheme() === 'dark'"
            [class.reader-theme-sepia]="store.activeTheme() === 'sepia'"
            [style.font-size.px]="store.fontSize()"
            [style.line-height]="store.lineHeight()"
          >
            <header class="reader-content-header">
              <h2>{{ chapter.title || ('Chapter ' + chapter.chapterNumber) }}</h2>
              <p>
                Volume {{ chapter.volumeNumber }} - Chapter {{ chapter.chapterNumber }}.{{ chapter.chapterSubNumber }}
              </p>
            </header>

            <section class="reader-prose">
              @for (paragraph of chapterParagraphs(); track $index) {
                <p class="reader-paragraph">{{ paragraph }}</p>
              } @empty {
                <p class="reader-paragraph">No chapter content available.</p>
              }
            </section>
          </article>
        } @else {
          <p class="mt-4">Select a chapter to begin reading.</p>
        }
      </app-sepia-card>

      <nav class="reader-nav-bar" aria-label="Reader navigation controls">
        <app-sepia-button
          label="Prev"
          variant="secondary"
          [disabled]="!store.hasPrev()"
          (pressed)="goPrev()"
        />
        <app-sepia-button label="ToC" variant="ghost" (pressed)="goToToc()" />
        <app-sepia-button
          [label]="store.settingsOpen() ? 'Hide Settings' : 'Settings'"
          variant="ghost"
          (pressed)="toggleReaderSettings()"
        />
        <app-sepia-button label="Next" [disabled]="!store.hasNext()" (pressed)="goNext()" />
      </nav>
    </main>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChapterReaderPage {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  readonly store = inject(ReaderFeatureStore);
  private readonly routeParamMap = toSignal(this.route.paramMap, {
    initialValue: this.route.snapshot.paramMap,
  });
  private readonly queryParamMap = toSignal(this.route.queryParamMap, {
    initialValue: this.route.snapshot.queryParamMap,
  });

  readonly readerParams = computed(() => {
    const map = this.routeParamMap();
    const novelId = map.get('novelId');
    const volumeNumber = map.get('volumeNumber');
    const chapterNumber = map.get('chapterNumber');
    const chapterSubNumber = map.get('chapterSubNumber');

    if (!novelId || !volumeNumber || !chapterNumber) {
      return null;
    }

    return {
      novelId,
      address: {
        volumeNumber: Number(volumeNumber),
        chapterNumber: Number(chapterNumber),
        chapterSubNumber: chapterSubNumber ? Number(chapterSubNumber) : undefined,
      },
    };
  });

  readonly chapterParagraphs = computed(() => {
    const content = this.store.activeChapter()?.content ?? '';

    return content
      .split(/\n+/g)
      .map((chunk) => chunk.trim())
      .filter((chunk) => !!chunk.length);
  });

  private readonly syncReaderSettingsFromQueryEffect = effect(() => {
    const params = this.queryParamMap();
    const fontSize = parseBoundedNumber(params.get('fs'), 20, 14, 32);
    const lineHeight = parseBoundedNumber(params.get('lh'), 1.8, 1.2, 2.4);
    const theme = parseTheme(params.get('theme'));
    const settings = params.get('settings');

    this.store.setFontSize(fontSize);
    this.store.setLineHeight(lineHeight);
    this.store.setTheme(theme);

    if (settings === 'open' && !this.store.settingsOpen()) {
      this.store.toggleSettings();
    }

    if (settings !== 'open' && this.store.settingsOpen()) {
      this.store.toggleSettings();
    }
  });

  private readonly loadChapterEffect = effect(() => {
    const params = this.readerParams();

    if (!params || !isValidAddress(params.address)) {
      return;
    }

    void this.store.loadChapter(params.novelId, params.address);
  });

  goNext(): void {
    const params = this.readerParams();
    const nextAddress = this.store.getNextAddress();

    if (!params || !nextAddress) {
      return;
    }

    void this.navigateToAddress(params.novelId, nextAddress);
  }

  goPrev(): void {
    const params = this.readerParams();
    const prevAddress = this.store.getPrevAddress();

    if (!params || !prevAddress) {
      return;
    }

    void this.navigateToAddress(params.novelId, prevAddress);
  }

  goToToc(): void {
    const params = this.readerParams();

    if (!params) {
      return;
    }

    void this.router.navigate(['/novel', params.novelId]);
  }

  toggleReaderSettings(): void {
    this.store.toggleSettings();
    void this.syncReaderSettingsToUrl();
  }

  adjustFontSize(delta: number): void {
    this.store.changeFontSize(delta);
    void this.syncReaderSettingsToUrl();
  }

  adjustLineHeight(delta: number): void {
    this.store.changeLineHeight(delta);
    void this.syncReaderSettingsToUrl();
  }

  setTheme(theme: ReaderTheme): void {
    this.store.setTheme(theme);
    void this.syncReaderSettingsToUrl();
  }

  resetReaderSettings(): void {
    this.store.resetReadingPreferences();
    void this.syncReaderSettingsToUrl();
  }

  themeLabel(theme: ReaderTheme): string {
    return this.store.activeTheme() === theme ? `- ${capitalize(theme)}` : capitalize(theme);
  }

  private syncReaderSettingsToUrl(): Promise<boolean> {
    return this.router.navigate([], {
      relativeTo: this.route,
      queryParams: {
        fs: this.store.fontSize(),
        lh: Number(this.store.lineHeight().toFixed(1)),
        theme: this.store.activeTheme(),
        settings: this.store.settingsOpen() ? 'open' : null,
      },
      queryParamsHandling: 'merge',
    });
  }

  private navigateToAddress(novelId: string, address: ChapterAddress): Promise<boolean> {
    return this.router.navigate([
      '/novel',
      novelId,
      'chapter',
      address.volumeNumber,
      address.chapterNumber,
      address.chapterSubNumber ?? 0,
    ]);
  }
}

function isValidAddress(address: ChapterAddress): boolean {
  return (
    Number.isFinite(address.volumeNumber) &&
    Number.isFinite(address.chapterNumber) &&
    (address.chapterSubNumber === undefined || Number.isFinite(address.chapterSubNumber))
  );
}

function parseBoundedNumber(value: string | null, fallback: number, min: number, max: number): number {
  if (!value) {
    return fallback;
  }

  const parsed = Number(value);

  if (!Number.isFinite(parsed)) {
    return fallback;
  }

  return Math.max(min, Math.min(parsed, max));
}

function parseTheme(value: string | null): ReaderTheme {
  return value === 'light' || value === 'dark' || value === 'sepia' ? value : 'sepia';
}

function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}
