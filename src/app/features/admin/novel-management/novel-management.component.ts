import { Component } from '@angular/core';
import { NovelListComponent } from './novel-list/novel-list.component';
import { MatButtonModule } from '@angular/material/button';
import { RouterLink } from '@angular/router';
import { routes } from '@/app/core/constants/routes.constant';
import { NovelManagementStore } from './novel-management.store';
@Component({
    selector: 'app-novel-management',
    imports: [NovelListComponent, MatButtonModule, RouterLink],
    templateUrl: './novel-management.component.html',
    styleUrl: './novel-management.component.scss',
    providers: [NovelManagementStore],
})
export class NovelManagementComponent {
    readonly routes = routes;
}
