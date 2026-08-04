import { AuthStateService } from '@/app/core/auth/auth-state.service';
import { routes } from '@/app/core/constants/routes.constant';
import { CommonModule } from '@angular/common';
import { Component, EventEmitter, inject, input, model, output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { Router } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { NotificationsComponent, SearchComponent, UserComponent } from '../components';

@Component({
    selector: 'app-admin-header',
    imports: [
        CommonModule,
        MatButtonModule,
        MatIconModule,
        MatToolbarModule,
        SearchComponent,
        NotificationsComponent,
        UserComponent,
    ],
    templateUrl: './admin-header.component.html',
    styleUrl: './admin-header.component.scss',
})
export class AdminHeaderComponent {
    authState = inject(AuthStateService);
    router = inject(Router);

    isMenuOpened = model(false);

    readonly user = this.authState.currentUser;
    public routers: typeof routes = routes;

    openMenu(): void {
        this.isMenuOpened.update((v) => !v);
    }

    signOut(): void {
        this.authState.logout();
        this.router.navigate([this.routers.LOGIN]);
    }
}
