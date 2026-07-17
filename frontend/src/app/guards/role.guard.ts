import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

function homeRouteFor(role: string | undefined): string | null {
    switch (role) {
        case 'ROLE_ADMIN_DSI':
            return '/admin/dashboard';
        case 'ROLE_SUPPORT_PROD':
            return '/support/dashboard';
        case 'ROLE_AGENCE_SIEGE':
            return '/agence/dashboard';
        default:
            return null;
    }
}

export const roleGuard: CanActivateFn = (route, state) => {
    const authService = inject(AuthService);
    const router = inject(Router);

    const routeRole: string | undefined = route.data['role'];
    const routeRoles: string[] | undefined = route.data['roles'];

    const user = authService.currentUser();
    if (!user) {
        return router.createUrlTree(['/login']);
    }

    const userRole = user.role;
    const allowed = routeRole
        ? userRole === routeRole
        : (routeRoles ? routeRoles.includes(userRole) : true);

    if (allowed) {
        return true;
    }

    const home = homeRouteFor(userRole);
    if (home && state.url !== home && !state.url.startsWith(home.replace('/dashboard', ''))) {
        return router.createUrlTree([home]);
    }

    authService.clearSession();
    return router.createUrlTree(['/login']);
};
