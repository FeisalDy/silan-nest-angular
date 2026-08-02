import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';

import { AuthStateService } from '../../../core/auth/auth-state.service';
import { SepiaButtonComponent } from '../../../shared/ui/button/sepia-button.component';
import { SepiaCardComponent } from '../../../shared/ui/card/sepia-card.component';
import { SepiaInputComponent } from '../../../shared/ui/input/sepia-input.component';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatButton } from '@angular/material/button';
import { MatCard, MatCardActions, MatCardContent } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { FormErrorsComponent } from '@/app/shared/forms/components/form-error.component';
import { MatInputModule } from '@angular/material/input';
import { UiButtonComponent } from '@/app/shared/ui/button/ui-button.component';
import { AlertComponent } from '@/app/shared/ui/banner/alert/alert.component';
import { LoadingButtonDirective } from '@/app/shared/ui/button/loading-button.directive';

interface LoginForm {
    email: FormControl<string>;
    password: FormControl<string>;
}

@Component({
    selector: 'app-login-page',
    imports: [
        ReactiveFormsModule,
        SepiaButtonComponent,
        SepiaCardComponent,
        SepiaInputComponent,
        MatFormFieldModule,
        MatButton,
        MatCard,
        MatCardActions,
        MatCardContent,
        MatIconModule,
        FormErrorsComponent,
        MatInputModule,
        UiButtonComponent,
        AlertComponent,
        LoadingButtonDirective,
    ],
    templateUrl: './login.page.html',
    styleUrl: './login.page.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoginPage {
    private readonly authState = inject(AuthStateService);
    private readonly router = inject(Router);

    readonly isSubmitting = signal(false);
    readonly errorMessage = signal<string | null>(null);

    readonly form = new FormGroup<LoginForm>({
        email: new FormControl('', {
            nonNullable: true,
            validators: [Validators.required, Validators.email],
            updateOn: 'blur',
        }),
        password: new FormControl('', {
            nonNullable: true,
            validators: [Validators.required],
        }),
    });

    constructor() {
        this.form.valueChanges.subscribe(() => {
            if (this.errorMessage()) {
                this.errorMessage.set(null);
            }
        });
    }

    async onSubmit(): Promise<void> {
        if (this.form.invalid || this.isSubmitting()) {
            return;
        }

        this.isSubmitting.set(true);

        try {
            // HttpOnly cookies are set by NestJS automatically on response
            await this.authState.login(this.form.getRawValue());
            await this.router.navigateByUrl('/');
        } catch {
            this.errorMessage.set(
                'Unable to sign in. Please verify your credentials and try again.',
            );
        } finally {
            this.isSubmitting.set(false);
        }
    }
}
