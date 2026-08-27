import { inject, Injectable } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Observable, map } from 'rxjs';
import {
    ConfirmationComponent,
    ConfirmationDialogData,
} from '@/app/shared/ui/popups/confirmation/confirmation.component';

@Injectable({ providedIn: 'root' })
export class ConfirmDialogService {
    private readonly dialog = inject(MatDialog);

    /**
     * Opens the confirmation dialog and resolves `true` only if the user
     * explicitly confirms. Dismissing (backdrop click, ESC) resolves `false`.
     */
    confirm(data: ConfirmationDialogData = {}): Observable<boolean> {
        const dialogRef = this.dialog.open(ConfirmationComponent, {
            data,
            width: '360px',
            autoFocus: false, // cdkFocusInitial on the button already handles focus
        });

        return dialogRef.afterClosed().pipe(map((result) => result === true));
    }
}
