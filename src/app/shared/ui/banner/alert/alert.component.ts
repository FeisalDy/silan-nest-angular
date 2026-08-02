import { Component, input } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
@Component({
    selector: 'app-alert',
    imports: [MatIconModule],
    templateUrl: './alert.component.html',
    styleUrl: './alert.component.scss',
})
export class AlertComponent {
    readonly message = input<string>();
}
