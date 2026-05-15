import { Routes } from '@angular/router';
import { authGuard } from './guards/auth.guard';
import { roleGuard } from './guards/role.guard';

export const routes: Routes = [
    { path: '', redirectTo: 'login', pathMatch: 'full' },
    {
        path: 'login',
        loadComponent: () => import('./components/login/login.component').then(m => m.LoginComponent)
    },
    {
        path: 'agence',
        canActivate: [authGuard, roleGuard],
        data: { role: 'ROLE_AGENCE_SIEGE' },
        children: [
            {
                path: 'dashboard',
                loadComponent: () => import('./components/dashboard-agence/dashboard-agence.component').then(m => m.DashboardAgenceComponent)
            }
        ]
    },
    {
        path: 'support',
        canActivate: [authGuard, roleGuard],
        data: { role: 'ROLE_SUPPORT_PROD' },
        children: [
            {
                path: 'dashboard',
                loadComponent: () => import('./components/dashboard-support/dashboard-support.component').then(m => m.DashboardSupportComponent)
            }
        ]
    },
    {
        path: 'admin',
        canActivate: [authGuard, roleGuard],
        data: { role: 'ROLE_ADMIN_DSI' },
        children: [
            {
                path: 'dashboard',
                loadComponent: () => import('./components/dashboard-admin/dashboard-admin.component').then(m => m.DashboardAdminComponent)
            }
                ,
                {
                    path: 'rh',
                    data: { role: 'ROLE_MANAGE_USERS' },
                    loadComponent: () => import('./components/hr/hr.component').then(m => m.HrComponent)
                }
        ]
    },
    { path: '**', redirectTo: 'login' }
];
