import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { MatCardModule } from '@angular/material/card';

@Component({
    selector: 'app-sepia-card',
    imports: [MatCardModule],
    host: {
        class: 'block',
    },
    template: `
        <!-- <mat-card class="sepia-card" [class.sepia-card-subtle]="variant() === 'subtle'">
            @if (title()) {
                <mat-card-header>
                    <mat-card-title>{{ title() }}</mat-card-title>
                    @if (subtitle()) {
                        <mat-card-subtitle>{{ subtitle() }}</mat-card-subtitle>
                    }
                </mat-card-header>
            }
            <mat-card-content>
                <ng-content />
            </mat-card-content>
            <ng-content select="[card-actions]" />
        </mat-card> -->
        <mat-card>
            @if (title()) {
                <mat-card-header>
                    <mat-card-title>{{ title() }}</mat-card-title>
                    @if (subtitle()) {
                        <mat-card-subtitle>{{ subtitle() }}</mat-card-subtitle>
                    }
                </mat-card-header>
            }
            <mat-card-content>
                <ng-content />
            </mat-card-content>
            <mat-card-actions [align]="actionsAlignment()">
                <ng-content select="[card-actions]" />
            </mat-card-actions>
        </mat-card>
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SepiaCardComponent {
    readonly title = input<string | null>(null);
    readonly subtitle = input<string | null>(null);
    readonly variant = input<'default' | 'subtle'>('default');
    readonly actionsAlignment = input<'start' | 'end'>('end');
}
