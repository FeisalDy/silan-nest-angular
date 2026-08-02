import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';

@Component({
    selector: 'app-sepia-button',
    imports: [MatButtonModule],
    template: `
        @if (variant() === 'ghost') {
            <button
                mat-stroked-button
                [type]="type()"
                [disabled]="disabled() || loading()"
                class="sepia-action"
                (click)="pressed.emit()"
            >
                {{ loading() ? loadingLabel() : label() }}
            </button>
        } @else {
            <button
                mat-flat-button
                [type]="type()"
                [disabled]="disabled() || loading()"
                class="sepia-action"
                [class.sepia-action-secondary]="variant() === 'secondary'"
                [class.sepia-action-warn]="variant() === 'warn'"
                (click)="pressed.emit()"
            >
                {{ loading() ? loadingLabel() : label() }}
            </button>
        }
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SepiaButtonComponent {
    readonly label = input.required<string>();
    readonly type = input<'button' | 'submit' | 'reset'>('button');
    readonly variant = input<'primary' | 'secondary' | 'warn' | 'ghost'>('primary');
    readonly loading = input(false);
    readonly disabled = input(false);
    readonly loadingLabel = input('Working...');
    readonly pressed = output<void>();
}
