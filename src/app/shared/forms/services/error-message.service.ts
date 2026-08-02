import { Injectable } from '@angular/core';
import { AbstractControl } from '@angular/forms';

@Injectable({
    providedIn: 'root',
})
export class ErrorMessageService {
    get(control: AbstractControl): string | null {
        const errors = control.errors;

        if (!errors) {
            return null;
        }

        console.log('ErrorMessageService: Control errors:', errors);

        if (errors['required']) {
            return 'This field is required.';
        }

        if (errors['email']) {
            return 'Please enter a valid email address.';
        }

        if (errors['minlength']) {
            return `Minimum ${errors['minlength'].requiredLength} characters.`;
        }

        if (errors['maxlength']) {
            return `Maximum ${errors['maxlength'].requiredLength} characters.`;
        }

        if (errors['pattern']) {
            return 'Invalid format.';
        }

        return 'Invalid value.';
    }
}
