import { routes } from '@/app/core/constants/routes.constant';
import { FlatTreeControl } from '@angular/cdk/tree';
import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { MatBadgeModule } from '@angular/material/badge';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatMenuModule } from '@angular/material/menu';
import { MatTreeFlatDataSource, MatTreeFlattener, MatTreeModule } from '@angular/material/tree';
import { RouterModule } from '@angular/router';
import { MatListModule } from '@angular/material/list';

interface SidebarNode {
    name: string;
    icon?: string;
    route?: string;
    badge?: string;
    badgeColor?: 'primary' | 'accent' | 'warn';
    active?: string;
    children?: SidebarNode[];
}

interface SidebarFlatNode {
    expandable: boolean;
    name: string;
    icon?: string;
    route?: string;
    badge?: string;
    badgeColor?: 'primary' | 'accent' | 'warn';
    level: number;
    active?: string;
}

const TREE_DATA: SidebarNode[] = [
    {
        name: 'Dashboard',
        icon: 'dashboard',
        route: routes.ADMIN_DASHBOARD,
    },
    {
        name: 'Novel Management',
        icon: 'menu_book',
        children: [
            {
                name: 'Novels',
                route: routes.ADMIN_NOVELS,
            },
            {
                name: 'Authors',
                route: routes.ADMIN_AUTHORS,
            },
            {
                name: 'Genres',
                route: routes.ADMIN_GENRES,
            },
            {
                name: 'Tags',
                route: routes.ADMIN_TAGS,
            },
        ],
    },
    {
        name: 'Import & Ingestion',
        icon: 'upload_file',
        children: [
            {
                name: 'Import Novel',
                route: routes.ADMIN_IMPORT,
            },
            {
                name: 'Import Queue',
                route: routes.ADMIN_IMPORT_QUEUE,
            },
            {
                name: 'Parsing Rules',
                route: routes.ADMIN_PARSING_RULES,
            },
            {
                name: 'Import History',
                route: routes.ADMIN_IMPORT_HISTORY,
            },
        ],
    },
    {
        name: 'Translation Pipeline',
        icon: 'translate',
        children: [
            {
                name: 'Active Pipelines',
                route: routes.ADMIN_TRANSLATION,
            },
            {
                name: 'Failed Jobs',
                route: routes.ADMIN_TRANSLATION_FAILED,
            },
            {
                name: 'Providers',
                route: routes.ADMIN_TRANSLATION_PROVIDER,
            },
        ],
    },
    {
        name: 'Search & Publishing',
        icon: 'manage_search',
        children: [
            {
                name: 'Search Index',
                route: routes.ADMIN_SEARCH_INDEX,
            },

            {
                name: 'Re-index',
                route: routes.ADMIN_REINDEX,
            },
        ],
    },
    {
        name: 'Background Jobs',
        icon: 'pending_actions',
        badge: 'Live',
        badgeColor: 'primary',
        children: [
            {
                name: 'Jobs',
                route: routes.ADMIN_JOBS,
            },
            {
                name: 'Active Jobs',
                route: routes.ADMIN_JOBS_ACTIVE,
            },
            {
                name: 'Failed Jobs',
                route: routes.ADMIN_JOBS_FAILED,
            },
            {
                name: 'Workers',
                route: routes.ADMIN_JOBS_WORKERS,
            },
            {
                name: 'Metrics',
                route: routes.ADMIN_JOBS_METRICS,
            },
        ],
    },
    {
        name: 'Users',
        icon: 'group',
        children: [
            {
                name: 'Users',
                route: routes.ADMIN_USERS,
            },
            {
                name: 'Roles',
                route: routes.ADMIN_ROLES,
            },
        ],
    },
    {
        name: 'System',
        icon: 'settings',
        children: [
            {
                name: 'Settings',
                route: routes.ADMIN_SETTINGS,
            },
            {
                name: 'Logs',
                route: routes.ADMIN_LOGS,
            },
            {
                name: 'Storage',
                route: routes.ADMIN_STORAGE,
            },
            {
                name: 'API Keys',
                route: routes.ADMIN_API_KEYS,
            },
        ],
    },
];

@Component({
    selector: 'app-admin-sidebar',
    imports: [
        CommonModule,
        MatBadgeModule,
        MatButtonModule,
        MatFormFieldModule,
        MatIconModule,
        MatInputModule,
        MatInputModule,
        MatMenuModule,
        MatTreeModule,
        RouterModule,
        MatListModule,
    ],
    templateUrl: './admin-sidebar.component.html',
    styleUrl: './admin-sidebar.component.scss',
})
export class AdminSidebarComponent {
    dialog = inject(MatDialog);
    public routes: typeof routes = routes;

    private _transformer = (node: SidebarNode, level: number): SidebarFlatNode => ({
        expandable: !!node.children?.length,
        name: node.name,
        icon: node.icon,
        route: node.route,
        badge: node.badge,
        badgeColor: node.badgeColor,
        level,
        active: node.active,
    });

    treeControl = new FlatTreeControl<SidebarFlatNode>(
        (node) => node.level,
        (node) => node.expandable,
    );

    treeFlattener = new MatTreeFlattener<SidebarNode, SidebarFlatNode>(
        this._transformer,
        (node) => node.level,
        (node) => node.expandable,
        (node) => node.children,
    );

    dataSource = new MatTreeFlatDataSource<SidebarNode, SidebarFlatNode>(
        this.treeControl,
        this.treeFlattener,
    );

    constructor() {
        this.dataSource.data = TREE_DATA;
    }

    hasChild = (_: number, node: SidebarFlatNode): boolean => node.expandable;

    stopPropagation(event: Event): void {
        event.stopPropagation();
    }
}
