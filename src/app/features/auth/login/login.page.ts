import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';

import { AuthApiService } from '../../../core/api/services/auth-api.service';
import { AuthStateService } from '../../../core/auth/auth-state.service';
import { SepiaButtonComponent } from '../../../shared/ui/button/sepia-button.component';
import { SepiaCardComponent } from '../../../shared/ui/card/sepia-card.component';
import { SepiaInputComponent } from '../../../shared/ui/input/sepia-input.component';

interface LoginForm {
  email: FormControl<string>;
  password: FormControl<string>;
}

@Component({
  selector: 'app-login-page',
  imports: [ReactiveFormsModule, SepiaButtonComponent, SepiaCardComponent, SepiaInputComponent],
  template: `
    <main class="page-shell">
      <app-sepia-card title="Login" subtitle="Continue your reading session" variant="subtle">
        <form [formGroup]="form" (ngSubmit)="onSubmit()" class="form-stack">
          <app-sepia-input
            label="Email"
            type="email"
            autocomplete="email"
            formControlName="email"
            placeholder="reader@silan.app"
          />

          <app-sepia-input
            label="Password"
            type="password"
            autocomplete="current-password"
            formControlName="password"
            placeholder="Your password"
          />

          @if (errorMessage()) {
            <p class="error-text">{{ errorMessage() }}</p>
          }

          <app-sepia-button
            type="submit"
            label="Sign in"
            loadingLabel="Signing in..."
            [loading]="isSubmitting()"
            [disabled]="form.invalid || isSubmitting()"
          />
        </form>
      </app-sepia-card>
    </main>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoginPage {
  private readonly authApi = inject(AuthApiService);
  private readonly authState = inject(AuthStateService);
  private readonly router = inject(Router);

  readonly isSubmitting = signal(false);
  readonly errorMessage = signal<string | null>(null);

  readonly form = new FormGroup<LoginForm>({
    email: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.email],
    }),
    password: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required],
    }),
  });

  async onSubmit(): Promise<void> {
    if (this.form.invalid || this.isSubmitting()) {
      return;
    }

    this.isSubmitting.set(true);
    this.errorMessage.set(null);

    try {
      const session = await this.authApi.login(this.form.getRawValue());
      this.authState.setSession(session.token, session.user);
      await this.router.navigateByUrl('/');
    } catch {
      this.errorMessage.set('Unable to sign in. Please verify your credentials and try again.');
    } finally {
      this.isSubmitting.set(false);
    }
  }
}

