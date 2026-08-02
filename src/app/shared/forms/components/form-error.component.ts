import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { AbstractControl } from '@angular/forms';
import { merge, startWith, switchMap } from 'rxjs';
import { ErrorMessageService } from '../services/error-message.service';

@Component({
    selector: 'mat-error[appFormErrors]',
    standalone: true,
    template: `{{ message() }}`,

    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FormErrorsComponent {
    readonly control = input.required<AbstractControl>({ alias: 'appFormErrors' });
    private readonly errorMessages = inject(ErrorMessageService);

    private readonly control$ = toObservable(this.control);

    private readonly formTrigger = toSignal(
        this.control$.pipe(
            switchMap((ctrl) => merge(ctrl.statusChanges, ctrl.valueChanges).pipe(startWith(null))),
        ),
    );

    readonly message = computed(() => {
        this.formTrigger();

        const ctrl = this.control();
        if (!ctrl || !ctrl.errors) return null;

        return this.errorMessages.get(ctrl);
    });
}
