import { Component, inject, input } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import {
    MatDialog,
    MatDialogActions,
    MatDialogClose,
    MatDialogContent,
    MatDialogRef,
    MatDialogTitle,
} from '@angular/material/dialog';
@Component({
    selector: 'app-confirmation',
    imports: [MatDialogActions, MatDialogClose, MatDialogTitle, MatDialogContent, MatButtonModule],
    templateUrl: './confirmation.component.html',
    styleUrl: './confirmation.component.scss',
})
export class ConfirmationComponent {
    dialogRef = inject(MatDialogRef<ConfirmationComponent>);

    title = input('Are you sure?');
    dialogText = input('Do you really want to perform this action? This process cannot be undone.');
    submitButtonText = input('Yes');
    cancelButtonText = input('No');

    
}
