import { Routes } from '@angular/router';
import { authGuard } from './guards/auth.guard';
import { roleGuard } from './guards/role.guard';
import { loginGuard } from './guards/login.guard';
import { AppLayoutComponent } from './layout/app-layout.component';

const sharedChildren = [
    { path: '', redirectTo: 'dashboard', pathMatch: 'full' as const },
    {
        path: 'dashboard',
        loadComponent: () => import('./pages/dashboard-page/dashboard-page.component').then(m => m.DashboardPageComponent)
    },
    {
        path: 'incidents',
        loadComponent: () => import('./pages/incidents-page/incidents-page.component').then(m => m.IncidentsPageComponent)
    },
    {
        path: 'affectations',
        loadComponent: () => import('./pages/affectations-page/affectations-page.component').then(m => m.AffectationsPageComponent)
    },
];

const adminChildren = [
    ...sharedChildren,
    {
        path: 'utilisateurs',
        loadComponent: () => import('./pages/utilisateurs-page/utilisateurs-page.component').then(m => m.UtilisateursPageComponent)
    },
    {
        path: 'agences',
        loadComponent: () => import('./pages/agences-page/agences-page.component').then(m => m.AgencesPageComponent)
    },
    {
        path: 'domaines',
        loadComponent: () => import('./pages/domaines-page/domaines-page.component').then(m => m.DomainesPageComponent)
    },
];

export const routes: Routes = [
    { path: '', redirectTo: 'login', pathMatch: 'full' },
    {
        path: 'login',
        canActivate: [loginGuard],
        loadComponent: () => import('./components/login/login.component').then(m => m.LoginComponent)
    },
    {
        path: 'agence',
        component: AppLayoutComponent,
        canActivate: [authGuard, roleGuard],
        data: { role: 'ROLE_AGENCE_SIEGE' },
        children: sharedChildren.filter(c => c.path !== 'affectations')
    },
    {
        path: 'support',
        component: AppLayoutComponent,
        canActivate: [authGuard, roleGuard],
        data: { role: 'ROLE_SUPPORT_PROD' },
        children: sharedChildren
    },
    {
        path: 'admin',
        component: AppLayoutComponent,
        canActivate: [authGuard, roleGuard],
        data: { role: 'ROLE_ADMIN_DSI' },
        children: adminChildren
    },
    { path: 'admin/rh', redirectTo: 'admin/utilisateurs', pathMatch: 'full' },
    { path: 'admin/users', redirectTo: 'admin/utilisateurs', pathMatch: 'full' },
    { path: '**', redirectTo: 'login' }
];
