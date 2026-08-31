import { AdminLayoutComponent } from './shared/ui/layouts/admin-layout/admin-layout.component';
import { Routes } from '@angular/router';
import { authSessionGuard } from './core/guards/auth-session.guard';
import { roleGuard } from './core/guards/role.guard';
import { AdminComponent } from '@/app/features/admin/admin.component';
import { PublicLayoutComponent } from './shared/ui/layouts/public-layout/public-layout.component';
import { NotFoundComponent } from './shared/ui/not-found/not-found.component';
export const routes: Routes = [
    {
        path: '404',
        component: NotFoundComponent,
    },
    {
        path: '',
        component: PublicLayoutComponent,
        children: [
            {
                path: '',
                loadComponent: () => import('./features/home/home.page').then((m) => m.HomePage),
            },
            {
                path: 'browse',
                loadComponent: () =>
                    import('./features/novels/browse/browse.page').then((m) => m.BrowsePage),
            },
            {
                path: 'novel/:id',
                loadComponent: () =>
                    import('./features/novels/novel-detail/novel-detail.page').then(
                        (m) => m.NovelDetailPage,
                    ),
            },
            {
                path: 'novel/:novelId/chapter/:volumeNumber/:chapterNumber',
                loadComponent: () =>
                    import('./features/reader/chapter/chapter-reader.page').then(
                        (m) => m.ChapterReaderPage,
                    ),
            },
            {
                path: 'novel/:novelId/chapter/:volumeNumber/:chapterNumber/:chapterSubNumber',
                loadComponent: () =>
                    import('./features/reader/chapter/chapter-reader.page').then(
                        (m) => m.ChapterReaderPage,
                    ),
            },
            {
                path: 'login',
                loadComponent: () =>
                    import('./features/auth/login/login.page').then((m) => m.LoginPage),
            },
            {
                path: 'profile',
                canActivate: [authSessionGuard],
                loadComponent: () =>
                    import('./features/profile/profile.page').then((m) => m.ProfilePage),
            },
        ],
    },
    {
        path: 'admin',
        canActivate: [authSessionGuard, roleGuard],
        component: AdminLayoutComponent,
        children: [
            {
                path: '',
                redirectTo: 'dashboard',
                pathMatch: 'full',
            },
            {
                path: 'dashboard',
                loadComponent: () =>
                    import('./features/admin/dashboard/admin-dashboard.page').then(
                        (m) => m.AdminDashboardPage,
                    ),
            },
            {
                path: 'novels',
                children: [
                    {
                        path: '',
                        loadComponent: () =>
                            import('./features/admin/novel-management/novel-management.component').then(
                                (m) => m.NovelManagementComponent,
                            ),
                    },
                    {
                        path: 'import',
                        loadComponent: () =>
                            import('./features/admin/novel-management/novel-import/novel-import.component').then(
                                (m) => m.NovelImportComponent,
                            ),
                    },
                    {
                        path: ':id',
                        loadComponent: () =>
                            import('./features/admin/novel-management/novel-detail/novel-detail.component').then(
                                (m) => m.NovelDetailComponent,
                            ),
                    },
                    {
                        path: ':id/chapters/:chapterId',
                        loadComponent: () =>
                            import('./features/admin/novel-management/novel-detail/chapter-editor/chapter-editor.component').then(
                                (m) => m.ChapterEditorComponent,
                            ),
                    },
                ],
            },
            {
                path: 'jobs',
                loadComponent: () =>
                    import('./features/admin/jobs/jobs.component').then((m) => m.JobsComponent),
                children: [
                    {
                        path: '',
                        loadComponent: () =>
                            import('./features/admin/jobs/job-list/job-list.component').then(
                                (m) => m.JobListComponent,
                            ),
                    },
                    {
                        path: 'active',
                        loadComponent: () =>
                            import('./features/admin/jobs/job-active-list/job-active-list.component').then(
                                (m) => m.JobActiveListComponent,
                            ),
                    },
                ],
            },
        ],
    },
    {
        path: '**',
        redirectTo: '404',
    },
];
