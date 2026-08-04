import { Component } from '@angular/core';
import { NovelListComponent } from './novel-list/novel-list.component';

@Component({
    selector: 'app-novel-management',
    imports: [NovelListComponent],
    templateUrl: './novel-management.component.html',
    styleUrl: './novel-management.component.scss',
})
export class NovelManagementComponent {}
