import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router } from '@angular/router';

import { AuthStateService } from '../../core/auth/auth-state.service';
import { SepiaButtonComponent } from '../../shared/ui/button/sepia-button.component';
import { SepiaCardComponent } from '../../shared/ui/card/sepia-card.component';

@Component({
    selector: 'app-profile-page',
    imports: [SepiaButtonComponent, SepiaCardComponent],
    templateUrl: './profile.page.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProfilePage {
    readonly authState = inject(AuthStateService);
    private readonly router = inject(Router);

    logout(): void {
        this.authState.logout();
        void this.router.navigateByUrl('/login');
    }
}
