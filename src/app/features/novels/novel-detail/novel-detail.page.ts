import { ChangeDetectionStrategy, Component, computed, effect, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';

import { SepiaButtonComponent } from '../../../shared/ui/button/sepia-button.component';
import { SepiaCardComponent } from '../../../shared/ui/card/sepia-card.component';
import { SepiaInputComponent } from '../../../shared/ui/input/sepia-input.component';
import { NovelsFeatureStore } from '../novels-feature.store';

@Component({
  selector: 'app-novel-detail-page',
  imports: [ReactiveFormsModule, SepiaCardComponent, SepiaButtonComponent, SepiaInputComponent],
  template: `
    <main class="page-shell">
      @if (store.selectedNovel(); as novel) {
        <section class="novel-detail-layout">
          <app-sepia-card class="novel-hub-header" variant="subtle">
            <section class="novel-hub-grid">
              <img [src]="novel.coverUrl || fallbackCover" [alt]="novel.title" class="novel-cover" />
              <div class="novel-hub-main">
                <p class="novel-kicker">Novel Hub</p>
                <h1 class="novel-title">{{ novel.title }}</h1>

                <div class="novel-meta-row">
                  <span class="novel-meta-chip">{{ novel.status || 'unknown' }}</span>
                  <span class="novel-meta-chip">{{ novel.languageCode || 'n/a' }}</span>
                  @if (novel.author?.name) {
                    <span class="novel-meta-chip">By {{ novel.author?.name }}</span>
                  }
                </div>

                <p class="novel-synopsis">{{ novel.synopsis || 'No synopsis available yet.' }}</p>

                @if (novel.aliases?.length) {
                  <div class="novel-aliases-wrap">
                    <span class="novel-alias-label">Aliases</span>
                    <div class="novel-aliases-row">
                      @for (alias of novel.aliases; track alias) {
                        <span class="novel-alias-chip">{{ alias }}</span>
                      }
                    </div>
                  </div>
                }

                <div class="reader-toolbar mt-4">
                  <app-sepia-button label="Start Reading" (pressed)="startReading()" />
                  <app-sepia-button label="Back to Browse" variant="ghost" (pressed)="goBrowse()" />
                </div>
              </div>
            </section>
          </app-sepia-card>

          <app-sepia-card class="author-spotlight-card" title="Author Profile" variant="subtle">
            <section class="author-spotlight">
              <img
                [src]="novel.author?.photoUrl || fallbackAuthorPhoto"
                [alt]="novel.author?.name || 'Author profile'"
                class="author-avatar"
              />
              <div>
                <h3 class="author-name">{{ novel.author?.name || 'Unknown author' }}</h3>
                <p class="author-bio">{{ novel.author?.biography || 'Biography not provided yet.' }}</p>
              </div>
            </section>
          </app-sepia-card>
        </section>

        <app-sepia-card title="Table of Contents" subtitle="Choose where to start." class="mt-6">
          <form class="form-stack" (submit)="applyTocSearch($event)">
            <app-sepia-input
              label="Filter chapters"
              type="search"
              autocomplete="off"
              placeholder="Search chapter title"
              [formControl]="tocSearchControl"
            />
            <app-sepia-button type="submit" label="Apply" variant="ghost" />
          </form>

          <section class="grid gap-3">
            @for (chapter of store.novelChapters(); track chapter.id) {
              <a
                class="reader-nav-link toc-entry"
                href=""
                (click)="openChapter($event, chapter.novelId, chapter.volumeNumber, chapter.chapterNumber, chapter.chapterSubNumber)"
              >
                <strong>
                  Vol {{ chapter.volumeNumber }} - Ch {{ chapter.chapterNumber }}.{{ chapter.chapterSubNumber }}
                </strong>
                <small>{{ chapter.title || 'Untitled chapter' }}</small>
              </a>
            } @empty {
              <p class="state-note" aria-live="polite">No chapters available yet.</p>
            }
          </section>

          <div class="toc-footer mt-4">
            <p>
              Showing {{ store.novelChapters().length }} chapter(s) - Page {{ store.tocMeta().page }} of
              {{ store.tocMeta().pageCount }}
            </p>
            <div class="reader-toolbar">
              <app-sepia-button
                label="Previous"
                variant="ghost"
                [disabled]="!store.hasPrevTocPage()"
                (pressed)="goPrevTocPage()"
              />
              <app-sepia-button
                label="Next"
                variant="ghost"
                [disabled]="!store.hasNextTocPage()"
                (pressed)="goNextTocPage()"
              />
            </div>
          </div>
        </app-sepia-card>
      } @else {
        <app-sepia-card title="Novel Detail">
          @if (store.detailLoading()) {
            <p class="state-note" aria-live="polite">Loading novel...</p>
          } @else {
            <p class="error-text" aria-live="polite">{{ store.detailError() ?? 'Novel not found.' }}</p>
          }
        </app-sepia-card>
      }
    </main>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NovelDetailPage {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  readonly store = inject(NovelsFeatureStore);
  readonly fallbackCover = 'https://placehold.co/192x280/fdfaf3/433422?text=Silan';
  readonly fallbackAuthorPhoto = 'https://placehold.co/120x120/fdfaf3/433422?text=Author';
  readonly tocSearchControl = new FormControl('', { nonNullable: true });
  private readonly routeParamMap = toSignal(this.route.paramMap, {
    initialValue: this.route.snapshot.paramMap,
  });
  private readonly queryParamMap = toSignal(this.route.queryParamMap, {
    initialValue: this.route.snapshot.queryParamMap,
  });

  readonly identifier = computed(() => this.routeParamMap().get('id') ?? 'unknown');

  private readonly loadNovelEffect = effect(() => {
    const identifier = this.identifier();

    if (!identifier || identifier === 'unknown') {
      return;
    }

    void this.store.loadNovel(identifier);
  });

  private readonly loadNovelChaptersEffect = effect(() => {
    const identifier = this.identifier();

    if (!identifier || identifier === 'unknown') {
      return;
    }

    const params = this.queryParamMap();
    const tocPage = parsePositiveNumber(params.get('tocPage')) ?? 1;
    const tocTake = parsePositiveNumber(params.get('tocTake')) ?? 10;
    const tocQ = params.get('tocQ') ?? undefined;

    this.store.setTocQuery({
      page: tocPage,
      take: tocTake,
      order: 'ASC',
      ...(tocQ ? { q: tocQ } : {}),
    });
    this.tocSearchControl.setValue(tocQ ?? '', { emitEvent: false });

    void this.store.loadNovelChapters(identifier);
  });

  startReading(): void {
    const first = this.store.novelChapters()[0];

    if (!first) {
      return;
    }

    void this.router.navigate([
      '/novel',
      first.novelId,
      'chapter',
      first.volumeNumber,
      first.chapterNumber,
      first.chapterSubNumber,
    ]);
  }

  openChapter(
    event: Event,
    novelId: string,
    volumeNumber: number,
    chapterNumber: number,
    chapterSubNumber: number,
  ): void {
    event.preventDefault();
    void this.router.navigate([
      '/novel',
      novelId,
      'chapter',
      volumeNumber,
      chapterNumber,
      chapterSubNumber,
    ]);
  }

  applyTocSearch(event: Event): void {
    event.preventDefault();
    this.store.setTocQuery({
      ...this.store.tocQuery(),
      q: this.tocSearchControl.getRawValue().trim() || undefined,
      page: 1,
    });
    void this.syncTocQueryToUrl();
  }

  goNextTocPage(): void {
    this.store.nextTocPage();
    void this.syncTocQueryToUrl();
  }

  goPrevTocPage(): void {
    this.store.prevTocPage();
    void this.syncTocQueryToUrl();
  }

  goBrowse(): void {
    void this.router.navigate(['/browse']);
  }

  private syncTocQueryToUrl(): Promise<boolean> {
    const tocQuery = this.store.tocQuery();

    return this.router.navigate([], {
      relativeTo: this.route,
      queryParams: {
        ...(tocQuery.q ? { tocQ: tocQuery.q } : { tocQ: null }),
        tocPage: tocQuery.page ?? 1,
        tocTake: tocQuery.take ?? 10,
      },
      queryParamsHandling: 'merge',
    });
  }
}

function parsePositiveNumber(value: string | null): number | undefined {
  if (!value) {
    return undefined;
  }

  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : undefined;
}

