import { ChangeDetectionStrategy, Component, forwardRef, input, signal } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';

@Component({
    selector: 'app-sepia-input',
    imports: [MatFormFieldModule, MatInputModule],
    providers: [
        {
            provide: NG_VALUE_ACCESSOR,
            useExisting: forwardRef(() => SepiaInputComponent),
            multi: true,
        },
    ],
    template: `
        <mat-form-field appearance="outline" class="sepia-field w-full">
            <mat-label>{{ label() }}</mat-label>
            <input
                matInput
                [type]="type()"
                [value]="value()"
                [placeholder]="placeholder()"
                [autocomplete]="autocomplete()"
                [disabled]="isDisabled()"
                [attr.aria-label]="ariaLabel()"
                (input)="handleInput($event)"
                (blur)="handleBlur()"
            />
        </mat-form-field>
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SepiaInputComponent implements ControlValueAccessor {
    readonly label = input.required<string>();
    readonly type = input<'text' | 'email' | 'password' | 'search'>('text');
    readonly placeholder = input('');
    readonly autocomplete = input('off');
    readonly ariaLabel = input<string | null>(null);

    readonly value = signal('');
    readonly isDisabled = signal(false);

    private onChange: (value: string) => void = () => undefined;
    private onTouched: () => void = () => undefined;

    writeValue(value: string | null): void {
        this.value.set(value ?? '');
    }

    registerOnChange(fn: (value: string) => void): void {
        this.onChange = fn;
    }

    registerOnTouched(fn: () => void): void {
        this.onTouched = fn;
    }

    setDisabledState(isDisabled: boolean): void {
        this.isDisabled.set(isDisabled);
    }

    handleInput(event: Event): void {
        const target = event.target as HTMLInputElement;
        const nextValue = target.value;

        this.value.set(nextValue);
        this.onChange(nextValue);
    }

    handleBlur(): void {
        this.onTouched();
    }
}
