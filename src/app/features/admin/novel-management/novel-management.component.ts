import { Component } from '@angular/core';
import { NovelListComponent } from './novel-list/novel-list.component';
import { MatButtonModule } from '@angular/material/button';
import { RouterLink } from '@angular/router';
import { routes } from '@/app/core/constants/routes.constant';
@Component({
    selector: 'app-novel-management',
    imports: [NovelListComponent, MatButtonModule, RouterLink],
    templateUrl: './novel-management.component.html',
    styleUrl: './novel-management.component.scss',
    providers: [],
})
export class NovelManagementComponent {
    readonly routes = routes;
}
