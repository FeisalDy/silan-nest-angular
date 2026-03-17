import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router } from '@angular/router';

import { AuthStateService } from '../../core/auth/auth-state.service';
import { SepiaButtonComponent } from '../../shared/ui/button/sepia-button.component';
import { SepiaCardComponent } from '../../shared/ui/card/sepia-card.component';

@Component({
  selector: 'app-profile-page',
  imports: [SepiaButtonComponent, SepiaCardComponent],
  template: `
    <main class="page-shell">
      <app-sepia-card title="Profile" subtitle="Session details">
        <p><strong>Email:</strong> {{ authState.currentUser()?.email ?? 'Not available' }}</p>
        <p><strong>Role:</strong> {{ authState.currentUser()?.role ?? 'Unknown' }}</p>
        <div class="mt-4">
          <app-sepia-button label="Logout" variant="warn" (pressed)="logout()" />
        </div>
      </app-sepia-card>
    </main>
  `,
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

