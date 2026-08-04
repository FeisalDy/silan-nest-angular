import { ChangeDetectorRef, Component, effect, OnDestroy, signal, ViewChild } from '@angular/core';
import { MatSidenav, MatSidenavModule } from '@angular/material/sidenav';
import { MediaMatcher } from '@angular/cdk/layout';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AdminHeaderComponent } from '../../headers/admin-header/admin-header.component';
import { AdminSidebarComponent } from '../../sidebars/admin-sidebar/admin-sidebar.component';

@Component({
    selector: 'app-admin-layout',
    imports: [
        CommonModule,
        RouterModule,
        AdminHeaderComponent,
        MatSidenavModule,
        AdminSidebarComponent,
    ],
    templateUrl: './admin-layout.component.html',
    styleUrl: './admin-layout.component.scss',
})
export class AdminLayoutComponent implements OnDestroy {
    @ViewChild(MatSidenav) drawer!: MatSidenav;
    readonly isMenuOpened = signal(false);

    readonly isDesktop = signal(false);

    private readonly mediaQuery: MediaQueryList;
    private readonly mediaQueryListener: (e: MediaQueryListEvent) => void;

    constructor(
        private cdr: ChangeDetectorRef,
        media: MediaMatcher,
    ) {
        this.mediaQuery = media.matchMedia('(min-width: 1025px)');

        this.isDesktop.set(this.mediaQuery.matches);

        this.mediaQueryListener = (event) => {
            this.isDesktop.set(event.matches);
            this.cdr.detectChanges();
        };

        this.mediaQuery.addEventListener('change', this.mediaQueryListener);

        effect(() => {
            if (this.isDesktop()) {
                this.isMenuOpened.set(true);
            } else {
                this.isMenuOpened.set(false);
            }
        });
    }

    ngOnDestroy() {
        this.mediaQuery.removeEventListener('change', this.mediaQueryListener);
        this.drawer?.close();
    }
}
