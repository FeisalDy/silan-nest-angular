import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { SepiaNavbarComponent } from './shared/ui/navbar/sepia-navbar.component';

@Component({
    selector: 'app-root',
    imports: [RouterOutlet, SepiaNavbarComponent],
    template: `
        <!-- <app-sepia-navbar /> -->
        <!-- <section> -->
        <router-outlet />
        <!-- </section> -->
    `,
    styleUrl: './app.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {}
