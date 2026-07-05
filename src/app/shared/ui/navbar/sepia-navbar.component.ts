import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  DOCUMENT,
  PLATFORM_ID,
  computed,
  effect,
  inject,
  signal,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Router, RouterLink } from '@angular/router';

import { AuthStateService } from '../../../core/auth/auth-state.service';
import { NavbarSearchStore } from '../../../features/novels/navbar-search.store';

type AppTheme = 'sepia' | 'light' | 'dark';

@Component({
  selector: 'app-sepia-navbar',
  imports: [RouterLink],
  template: `
    <header class="app-navbar">
      <div class="app-navbar-desktop">
        <a routerLink="/" class="brand brand-lockup">
          <span class="brand-title">Silan</span>
          <span class="brand-subtitle">Sepia Scholar</span>
        </a>

        <div class="search-slot" (click)="$event.stopPropagation()">
          <label class="global-search-wrap">
            <span class="search-prefix">Search</span>
            <input
              type="search"
              class="global-search-input"
              aria-label="Search novels"
              placeholder="Search novels, aliases..."
              [value]="searchStore.query()"
              (input)="onSearchInput($event)"
              (focus)="showQuickResults.set(true)"
            />
          </label>

          @if (showQuickResults() && (searchStore.query() || searchStore.error())) {
            <div class="quick-results-panel">
              @if (searchStore.isLoading()) {
                <p>Searching...</p>
              } @else if (searchStore.error()) {
                <p class="error-text">{{ searchStore.error() }}</p>
              } @else {
                @for (novel of searchStore.quickResults(); track novel.id) {
                  <a
                    [routerLink]="['/novel', novel.slug || novel.id]"
                    (click)="onQuickResultNavigate()"
                  >
                    <strong>{{ novel.title }}</strong>
                    <small>{{ novel.author?.name || 'Unknown author' }}</small>
                  </a>
                } @empty {
                  <p>No quick results found.</p>
                }
              }
            </div>
          }
        </div>

        <div class="navbar-actions">
          @if (isEditorOrAdmin()) {
            <button type="button" class="icon-btn" (click)="goToAdmin()">Dashboard</button>
          }
          <!--          TODO: Fix the other theme-->
          <!--          <button type="button" class="icon-btn" (click)="cycleTheme()">Theme: {{ activeTheme() }}</button>-->
          <button type="button" class="icon-btn" (click)="goToProfile()">
            {{ authState.isAuthenticated() ? 'Profile' : 'Login' }}
          </button>
          <!--          @if (authState.isAuthenticated()) {-->
          <!--            <button type="button" class="icon-btn" (click)="logout()">Logout</button>-->
          <!--          }-->
        </div>
      </div>

      <div class="app-navbar-mobile">
        <a routerLink="/" class="brand">Silan</a>
        <div class="navbar-actions">
          <button
            type="button"
            class="icon-btn"
            [attr.aria-expanded]="searchStore.mobileSearchOpen()"
            (click)="searchStore.toggleMobileSearch()"
          >
            Search
          </button>
          <button
            type="button"
            class="icon-btn"
            [attr.aria-expanded]="searchStore.mobileMenuOpen()"
            (click)="searchStore.toggleMobileMenu()"
          >
            Menu
          </button>
        </div>
      </div>
    </header>

    @if (searchStore.mobileSearchOpen()) {
      <section class="mobile-search-overlay" (click)="searchStore.closeMobileSearch()">
        <div
          class="mobile-search-panel"
          role="dialog"
          aria-modal="true"
          aria-label="Global search"
          (click)="$event.stopPropagation()"
        >
          <div class="mobile-search-head">
            <strong>Global Search</strong>
            <button type="button" class="icon-btn" (click)="searchStore.closeMobileSearch()">
              Close
            </button>
          </div>

          <label class="global-search-wrap mobile-search-wrap">
            <!--            <span class="search-prefix">Search</span>-->
            <input
              type="search"
              class="global-search-input"
              aria-label="Search novels"
              placeholder="Search novels..."
              [value]="searchStore.query()"
              (input)="onSearchInput($event)"
            />
          </label>

          @if (searchStore.query() || searchStore.error()) {
            <div class="quick-results-panel mobile-results">
              @if (searchStore.isLoading()) {
                <p>Searching...</p>
              } @else {
                @for (novel of searchStore.quickResults(); track novel.id) {
                  <a
                    [routerLink]="['/novel', novel.slug || novel.id]"
                    (click)="searchStore.closeMobileSearch(); onQuickResultNavigate()"
                  >
                    <strong>{{ novel.title }}</strong>
                    <small>{{ novel.author?.name || 'Unknown author' }}</small>
                  </a>
                } @empty {
                  <p>No quick results found.</p>
                }
              }
            </div>
          }
        </div>
      </section>
    }

    @if (searchStore.mobileMenuOpen()) {
      <section class="mobile-menu-sheet" role="dialog" aria-modal="true" aria-label="Mobile menu">
        <div class="mobile-menu-head">
          <strong>Menu</strong>
          <button type="button" class="icon-btn" (click)="searchStore.closeMobileMenu()">
            Close
          </button>
        </div>
        <a routerLink="/browse" (click)="searchStore.closeMobileMenu()">Browse</a>
        <a routerLink="/profile" (click)="searchStore.closeMobileMenu()">Profile</a>
        @if (isEditorOrAdmin()) {
          <a routerLink="/admin" (click)="searchStore.closeMobileMenu()">Dashboard</a>
        }
        <!--        TODO: fix other theme-->
        <!--        <button type="button" class="mobile-menu-action" (click)="cycleTheme()">Theme: {{ activeTheme() }}</button>-->
        @if (authState.isAuthenticated()) {
          <button type="button" class="mobile-menu-action" (click)="onMobileLogout()">
            Logout
          </button>
        }
      </section>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SepiaNavbarComponent {
  readonly searchStore = inject(NavbarSearchStore);
  readonly authState = inject(AuthStateService);

  private readonly router = inject(Router);
  private readonly document = inject(DOCUMENT);
  private readonly platformId = inject(PLATFORM_ID);

  readonly showQuickResults = signal(false);
  readonly activeTheme = signal<AppTheme>('sepia');

  readonly isEditorOrAdmin = computed(() => {
    const role = this.authState.currentUser()?.role;
    return role === 'ADMIN' || role === 'EDITOR';
  });

  constructor() {
    const destroyRef = inject(DestroyRef);

    effect((onCleanup) => {
      if (!isPlatformBrowser(this.platformId)) {
        return;
      }

      const handler = () => {
        this.showQuickResults.set(false);
        this.searchStore.closeQuickResults();
      };

      this.document.addEventListener('click', handler);
      onCleanup(() => this.document.removeEventListener('click', handler));
    });

    effect(() => {
      if (!isPlatformBrowser(this.platformId)) {
        return;
      }

      this.document.documentElement.setAttribute('data-theme', this.activeTheme());
    });

    destroyRef.onDestroy(() => {
      this.searchStore.closeMobileMenu();
      this.searchStore.closeMobileSearch();
    });
  }

  onSearchInput(event: Event): void {
    event.stopPropagation();
    const target = event.target as HTMLInputElement;
    this.showQuickResults.set(true);
    this.searchStore.setQuery(target.value);
  }

  onQuickResultNavigate(): void {
    this.showQuickResults.set(false);
    this.searchStore.closeQuickResults();
    this.searchStore.closeMobileSearch();
  }

  goToProfile(): void {
    const destination = this.authState.isAuthenticated() ? '/profile' : '/login';
    void this.router.navigateByUrl(destination);
  }

  goToAdmin(): void {
    void this.router.navigateByUrl('/admin');
  }

  logout(): void {
    this.authState.logout();
    this.searchStore.closeMobileMenu();
    void this.router.navigateByUrl('/login');
  }

  onMobileLogout(): void {
    this.logout();
    this.searchStore.closeMobileMenu();
  }

  cycleTheme(): void {
    const nextTheme: Record<AppTheme, AppTheme> = {
      sepia: 'light',
      light: 'dark',
      dark: 'sepia',
    };

    this.activeTheme.set(nextTheme[this.activeTheme()]);
  }
}
