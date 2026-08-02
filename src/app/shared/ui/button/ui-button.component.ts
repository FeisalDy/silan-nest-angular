import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

@Component({
    selector: 'app-ui-button',
    standalone: true,
    imports: [MatButtonModule, MatProgressSpinnerModule],
    template: `
        <button
            matButton
            [disabled]="disabled() || loading()"
            [type]="type()"
            [attr.data-loading]="loading() ? 'true' : null"
            [attr.aria-busy]="loading() ? 'true' : null"
            class="ui-button"
        >
            @if (loading()) {
                <mat-spinner diameter="16"></mat-spinner>
            }

            <span [class.invisible]="loading()">
                <ng-content />
            </span>
        </button>
    `,
    styles: [
        `
            .ui-button {
                position: relative;
                display: inline-flex;
                align-items: center;
                justify-content: center;
                gap: 0.5rem;
            }

            .invisible {
                visibility: hidden;
            }

            button[data-loading='true'] {
                cursor: wait;
            }
        `,
    ],
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UiButtonComponent {
    readonly type = input<'button' | 'submit' | 'reset'>('button');
    readonly loading = input(false);
    readonly disabled = input(false);
}
