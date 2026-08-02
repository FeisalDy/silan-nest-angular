import { Routes } from '@angular/router';
import { authSessionGuard } from './core/guards/auth-session.guard';
import { roleGuard } from './core/guards/role.guard';
import { AdminComponent } from '@/app/features/admin/admin.component';
export const routes: Routes = [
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
        path: 'novel/:id',
        loadComponent: () =>
            import('./features/novels/novel-detail/novel-detail.page').then(
                (m) => m.NovelDetailPage,
            ),
    },
    {
        path: 'login',
        loadComponent: () => import('./features/auth/login/login.page').then((m) => m.LoginPage),
    },
    {
        path: 'profile',
        canActivate: [authSessionGuard],
        loadComponent: () => import('./features/profile/profile.page').then((m) => m.ProfilePage),
    },
    // {
    //     path: 'admin',
    //     canActivate: [authSessionGuard, roleGuard],
    //     data: { roles: ['ADMIN', 'EDITOR'] },
    //     loadComponent: () =>
    //         import('./features/admin/dashboard/admin-dashboard.page').then(
    //             (m) => m.AdminDashboardPage,
    //         ),
    // },
    {
        path: 'admin',
        canActivate: [authSessionGuard, roleGuard],
        component: AdminComponent,
        children: [
            {
                path: 'dashboard',
                loadComponent: () =>
                    import('./features/admin/dashboard/admin-dashboard.page').then(
                        (m) => m.AdminDashboardPage,
                    ),
            },
        ],
    },
    {
        path: '**',
        redirectTo: '',
    },
];
