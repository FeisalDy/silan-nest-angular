import { ChangeDetectionStrategy, Component, effect, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';

import { SepiaButtonComponent } from '../../../shared/ui/button/sepia-button.component';
import { SepiaCardComponent } from '../../../shared/ui/card/sepia-card.component';
import { SepiaInputComponent } from '../../../shared/ui/input/sepia-input.component';
import { NovelsFeatureStore } from '../novels-feature.store';

@Component({
  selector: 'app-browse-page',
  imports: [ReactiveFormsModule, SepiaButtonComponent, SepiaCardComponent, SepiaInputComponent],
  template: `
    <main class="page-shell">
      <app-sepia-card title="Browse Novels" subtitle="Discover your next read.">
        <form class="form-stack" (submit)="onSearch($event)">
          <app-sepia-input
            label="Search"
            type="search"
            autocomplete="off"
            placeholder="Search title or keyword"
            [formControl]="searchControl"
          />
          <app-sepia-button type="submit" label="Search" [loading]="store.browseLoading()" />
        </form>

        @if (store.browseError()) {
          <p class="error-text mt-4" aria-live="polite">{{ store.browseError() }}</p>
        } @else if (store.browseLoading()) {
          <p class="state-note mt-4" aria-live="polite">Loading novels...</p>
        }

        <section class="mt-6 grid gap-4" [attr.aria-busy]="store.browseLoading()">
          @for (novel of store.browseItems(); track novel.id) {
            <app-sepia-card variant="subtle">
              <article class="browse-item-grid">
                <img [src]="novel.coverUrl || fallbackCover" [alt]="novel.title" class="browse-cover" />

                <div>
                  <h3 class="browse-title">{{ novel.title }}</h3>
                  <p class="browse-meta">{{ novel.status || 'unknown' }} - {{ novel.languageCode || 'n/a' }}</p>
                  <p class="browse-synopsis">{{ novel.synopsis || 'No synopsis available yet.' }}</p>

                  <div class="browse-author-row">
                    <img
                      [src]="novel.author?.photoUrl || fallbackAuthorPhoto"
                      [alt]="novel.author?.name || 'Author profile'"
                      class="browse-author-avatar"
                    />
                    <span>{{ novel.author?.name || 'Unknown author' }}</span>
                  </div>
                </div>
              </article>

              <div card-actions class="mt-4">
                <app-sepia-button
                  label="Open details"
                  variant="ghost"
                  (pressed)="openNovel(novel.slug || novel.id)"
                />
              </div>
            </app-sepia-card>
          } @empty {
            @if (!store.browseLoading()) {
              <p>No novels found for this query.</p>
            }
          }
        </section>

        <div card-actions class="mt-6 flex gap-3 items-center">
          <span class="state-note">Page {{ store.query().page ?? 1 }}</span>
          <app-sepia-button
            label="Previous"
            variant="secondary"
            [disabled]="!store.hasPrevPage() || store.browseLoading()"
            (pressed)="goPrev()"
          />
          <app-sepia-button
            label="Next"
            [disabled]="!store.hasNextPage() || store.browseLoading()"
            (pressed)="goNext()"
          />
        </div>
      </app-sepia-card>
    </main>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BrowsePage {
  readonly store = inject(NovelsFeatureStore);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly queryParamMap = toSignal(this.route.queryParamMap, {
    initialValue: this.route.snapshot.queryParamMap,
  });
  readonly searchControl = new FormControl('', { nonNullable: true });
  readonly fallbackCover = 'https://placehold.co/120x172/fdfaf3/433422?text=Silan';
  readonly fallbackAuthorPhoto = 'https://placehold.co/48x48/fdfaf3/433422?text=A';

  constructor() {
    effect(() => {
      const params = this.queryParamMap();
      const q = params.get('q') ?? undefined;
      const page = parsePositiveNumber(params.get('page')) ?? 1;
      const take = parsePositiveNumber(params.get('take')) ?? 10;

      this.store.setBrowseQuery({ q, page, take, order: 'ASC' });
      this.searchControl.setValue(q ?? '', { emitEvent: false });
      void this.store.loadBrowse();
    });
  }

  onSearch(event: Event): void {
    event.preventDefault();
    this.store.setSearch(this.searchControl.getRawValue());
    void this.syncBrowseQueryToUrl();
  }

  goNext(): void {
    this.store.nextPage();
    void this.syncBrowseQueryToUrl();
  }

  goPrev(): void {
    this.store.prevPage();
    void this.syncBrowseQueryToUrl();
  }

  openNovel(identifier: string): void {
    void this.router.navigate(['/novel', identifier]);
  }

  private syncBrowseQueryToUrl(): Promise<boolean> {
    const query = this.store.query();

    return this.router.navigate([], {
      relativeTo: this.route,
      queryParams: {
        ...(query.q ? { q: query.q } : { q: null }),
        page: query.page ?? 1,
        take: query.take ?? 10,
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

