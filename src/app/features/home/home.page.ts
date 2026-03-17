import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { SepiaButtonComponent } from '../../shared/ui/button/sepia-button.component';
import { SepiaCardComponent } from '../../shared/ui/card/sepia-card.component';
import { NovelsFeatureStore } from '../novels/novels-feature.store';

@Component({
  selector: 'app-home-page',
  imports: [RouterLink, SepiaButtonComponent, SepiaCardComponent],
  template: `
    <main class="page-shell home-shell">
<!--      <app-sepia-card title="The Sepia Scholar" subtitle="Focused reading in a calm, warm layout.">-->
      <app-sepia-card>
      @if (store.discoveryError()) {
          <p class="error-text" aria-live="polite">{{ store.discoveryError() }}</p>
        } @else if (store.discoveryLoading()) {
          <p class="state-note" aria-live="polite">Loading discovery feed...</p>
        }

        @if (activeFeatured(); as feature) {
          <section class="featured-carousel">
            <article class="featured-content">
              <img [src]="feature.coverUrl || fallbackCover" [alt]="feature.title" class="featured-cover" />
              <div>
                <p class="featured-kicker">Featured</p>
                <h2>{{ feature.title }}</h2>
                <p class="featured-synopsis">{{ feature.synopsis || 'Explore this highlighted novel from the library.' }}</p>
                <div class="reader-toolbar mt-4">
                  <app-sepia-button label="Read featured" (pressed)="openNovel(feature.slug || feature.id)" />
                  <app-sepia-button label="Browse all" variant="ghost" (pressed)="openBrowse()" />
                </div>
              </div>
            </article>

            @if (store.featuredNovels().length > 1) {
              <div class="featured-dots" aria-label="Featured carousel controls">
                @for (novel of store.featuredNovels(); track novel.id; let i = $index) {
                  <button
                    type="button"
                    class="featured-dot"
                    [class.featured-dot-active]="i === featuredIndex()"
                    [attr.aria-label]="'View featured novel ' + (i + 1)"
                    (click)="setFeatured(i)"
                  ></button>
                }
              </div>
            }
          </section>
        }
      </app-sepia-card>

      <section class="discovery-grid mt-6">
        <app-sepia-card title="Latest Updates" subtitle="Recently updated stories" class="discovery-main">
          <div class="latest-list">
            @for (novel of store.latestUpdates(); track novel.id) {
              <article
                class="latest-item"
                tabindex="0"
                (click)="openNovel(novel.slug || novel.id)"
                (keydown.enter)="openNovel(novel.slug || novel.id)"
                (keydown.space)="onItemKeydown($event, novel.slug || novel.id)"
              >
                <img [src]="novel.coverUrl || fallbackCover" [alt]="novel.title" class="latest-thumb" />
                <div>
                  <h3>{{ novel.title }}</h3>
                  <p>{{ timeAgo(novel.createdAt) }}</p>
                </div>
              </article>
            } @empty {
              @if (!store.discoveryLoading()) {
                <p>No latest updates yet.</p>
              }
            }
          </div>
        </app-sepia-card>

        <app-sepia-card title="Top Ranked" subtitle="Community favorites" class="discovery-side" variant="subtle">
          <ol class="rank-list">
            @for (novel of store.topRanked(); track novel.id; let i = $index) {
              <li>
                <span class="rank-number">#{{ i + 1 }}</span>
                <a [routerLink]="['/novel', novel.slug || novel.id]">{{ novel.title }}</a>
              </li>
            } @empty {
              <li>No rankings available.</li>
            }
          </ol>
        </app-sepia-card>
      </section>

      <app-sepia-card title="New Arrivals" subtitle="Fresh additions" class="mt-6" variant="subtle">
        <div class="new-arrivals-row">
          @for (novel of store.newArrivals(); track novel.id) {
            <article
              class="arrival-card"
              tabindex="0"
              (click)="openNovel(novel.slug || novel.id)"
              (keydown.enter)="openNovel(novel.slug || novel.id)"
              (keydown.space)="onItemKeydown($event, novel.slug || novel.id)"
            >
              <img [src]="novel.coverUrl || fallbackCover" [alt]="novel.title" />
              <h4>{{ novel.title }}</h4>
            </article>
          } @empty {
            <p>No new arrivals yet.</p>
          }
        </div>
      </app-sepia-card>
    </main>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomePage {
  private readonly router = inject(Router);
  readonly store = inject(NovelsFeatureStore);

  readonly fallbackCover = 'https://placehold.co/200x300/fdfaf3/433422?text=Silan';
  readonly featuredIndex = signal(0);

  readonly activeFeatured = computed(() => {
    const featured = this.store.featuredNovels();
    return featured[this.featuredIndex() % (featured.length || 1)] ?? null;
  });

  constructor() {
    void this.store.loadDiscovery();

    const timer = setInterval(() => {
      if (!this.store.featuredNovels().length) {
        return;
      }

      this.featuredIndex.update((value) => (value + 1) % this.store.featuredNovels().length);
    }, 4500);

    const destroyRef = inject(DestroyRef);
    destroyRef.onDestroy(() => clearInterval(timer));
  }

  setFeatured(index: number): void {
    this.featuredIndex.set(index);
  }

  openNovel(identifier: string): void {
    void this.router.navigate(['/novel', identifier]);
  }

  openBrowse(): void {
    void this.router.navigate(['/browse']);
  }

  onItemKeydown(event: Event, identifier: string): void {
    event.preventDefault();
    void this.router.navigate(['/novel', identifier]);
  }

  timeAgo(dateIso: string): string {
    const timestamp = Date.parse(dateIso);

    if (Number.isNaN(timestamp)) {
      return 'just now';
    }

    const elapsedMinutes = Math.max(1, Math.floor((Date.now() - timestamp) / 60000));

    if (elapsedMinutes < 60) {
      return `${elapsedMinutes}m ago`;
    }

    const elapsedHours = Math.floor(elapsedMinutes / 60);

    if (elapsedHours < 24) {
      return `${elapsedHours}h ago`;
    }

    return `${Math.floor(elapsedHours / 24)}d ago`;
  }
}

