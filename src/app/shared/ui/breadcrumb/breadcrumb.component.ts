import { Component, input, computed } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink, RouterModule } from '@angular/router';
import { routes } from '@/app/core/constants/routes.constant';
import {
    BreadcrumbHybridComponent,
    BreadcrumbItemDirective,
} from './breadcrumb-hybrid/breadcrumb-hybrid.component';
import { MatButtonModule } from '@angular/material/button';

export interface BreadcrumbItem {
    label: string;
    route: string;
    isLast: boolean;
}

@Component({
    selector: 'app-breadcrumb',
    templateUrl: './breadcrumb.component.html',
    styleUrls: ['./breadcrumb.component.scss'],
    standalone: true,
    imports: [
        BreadcrumbHybridComponent,
        BreadcrumbItemDirective,
        MatButtonModule,
        RouterLink,
        RouterModule,
        MatCardModule,
        MatIconModule,
    ],
})
export class BreadcrumbComponent {
    public readonly path = input<string>('');
    public readonly routes = routes;

    public readonly breadcrumbs = computed<BreadcrumbItem[]>(() => {
        const path = this.path();
        if (!path) return [];

        const segments = path.slice(1).split('/').filter(Boolean);
        const breadcrumbs: BreadcrumbItem[] = [];
        let currentRoute = '';

        for (let i = 0; i < segments.length; i++) {
            currentRoute += '/' + segments[i];
            const isLast = i === segments.length - 1;

            breadcrumbs.push({
                label: this.formatElement(segments[i]),
                route: currentRoute,
                isLast,
            });
        }

        return breadcrumbs;
    });

    // For backward compatibility with your template
    public readonly pathElements = computed(() => {
        return this.breadcrumbs()
            .slice(0, -1)
            .map((crumb) => crumb.label);
    });

    public readonly lastElement = computed(() => {
        const crumbs = this.breadcrumbs();
        return crumbs.length > 0 ? crumbs[crumbs.length - 1].label : '';
    });

    getRoute(index: number): string {
        const crumbs = this.breadcrumbs();
        return crumbs[index]?.route || '';
    }

    private formatElement(value: string): string {
        return value
            .replace(/[-_]/g, ' ')
            .replace(/(^|\s)\S/g, (letter: string) => letter.toUpperCase());
    }
}
