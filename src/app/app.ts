import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { SepiaNavbarComponent } from './shared/ui/navbar/sepia-navbar.component';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, SepiaNavbarComponent],
  template: `
    <app-sepia-navbar />
    <section class="app-content-shell">
      <router-outlet />
    </section>
  `,
  styleUrl: './app.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {}
