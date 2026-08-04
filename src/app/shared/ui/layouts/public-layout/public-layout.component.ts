import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

import { Component } from '@angular/core';
import { SepiaNavbarComponent } from '@/app/shared/ui/navbar/sepia-navbar.component';

@Component({
    selector: 'app-public-layout',
    imports: [CommonModule, RouterModule, SepiaNavbarComponent],
    templateUrl: './public-layout.component.html',
    styleUrl: './public-layout.component.scss',
})
export class PublicLayoutComponent {}
