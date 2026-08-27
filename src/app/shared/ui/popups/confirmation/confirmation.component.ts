import { Component, inject, input } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import {
    MatDialogActions,
    MatDialogClose,
    MatDialogContent,
    MatDialogRef,
    MatDialogTitle,
    MAT_DIALOG_DATA,
} from '@angular/material/dialog';

export interface ConfirmationDialogData {
    title?: string;
    dialogText?: string;
    submitButtonText?: string;
    cancelButtonText?: string;
}

@Component({
    selector: 'app-confirmation',
    imports: [MatDialogActions, MatDialogClose, MatDialogTitle, MatDialogContent, MatButtonModule],
    templateUrl: './confirmation.component.html',
    styleUrl: './confirmation.component.scss',
})
export class ConfirmationComponent {
    dialogRef = inject(MatDialogRef<ConfirmationComponent, boolean>);
    private data = inject<ConfirmationDialogData>(MAT_DIALOG_DATA, { optional: true });

    title = input(this.data?.title ?? 'Are you sure?');
    dialogText = input(
        this.data?.dialogText ??
            'Do you really want to perform this action? This process cannot be undone.',
    );
    submitButtonText = input(this.data?.submitButtonText ?? 'Yes');
    cancelButtonText = input(this.data?.cancelButtonText ?? 'No');
}
