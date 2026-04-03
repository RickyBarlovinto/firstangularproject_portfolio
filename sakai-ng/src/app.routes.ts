import { Routes } from '@angular/router';
import { AppLayout } from './app/layout/component/app.layout';
import { Landing } from './app/pages/landing/landing';
import { AdminLogin } from './app/pages/admin/admin-login';
import { AdminPanel } from './app/pages/admin/admin-panel';
import { Dashboard } from './app/pages/dashboard/dashboard';
import { Documentation } from './app/pages/documentation/documentation';
import { Notfound } from './app/pages/notfound/notfound';
import { adminAuthGuard } from './app/portfolio/admin-auth.guard';
export const appRoutes: Routes = [
    { path: '', pathMatch: 'full', redirectTo: 'portfolio' },
    { path: 'portfolio', component: Landing },
    { path: 'portfolio/about', component: Landing, data: { section: 'about' } },
    { path: 'portfolio/services', component: Landing, data: { section: 'services' } },
    { path: 'portfolio/testimonials', component: Landing, data: { section: 'testimonials' } },
    { path: 'portfolio/skills', component: Landing, data: { section: 'skills' } },
    { path: 'portfolio/languages', component: Landing, data: { section: 'languages' } },
    { path: 'portfolio/work', component: Landing, data: { section: 'projects' } },
    { path: 'portfolio/projects', component: Landing, data: { section: 'projects' } },
    { path: 'portfolio/contact', component: Landing, data: { section: 'contact' } },
    { path: 'landing', pathMatch: 'full', redirectTo: 'portfolio' },
    { path: 'admin/login', component: AdminLogin },
    { path: 'admin', component: AdminPanel, canActivate: [adminAuthGuard] },
    {
        path: 'dashboard',
        component: AppLayout,
        children: [
            { path: '', component: Dashboard },
            { path: 'documentation', component: Documentation },
            { path: 'uikit', loadChildren: () => import('./app/pages/uikit/uikit.routes').then((m) => m.default) },
            { path: 'pages', loadChildren: () => import('./app/pages/pages.routes').then((m) => m.default) }
        ]
    },
    { path: 'notfound', component: Notfound },
    { path: 'auth', loadChildren: () => import('./app/pages/auth/auth.routes').then((m) => m.default) },
    { path: '**', redirectTo: '/notfound' }
];
