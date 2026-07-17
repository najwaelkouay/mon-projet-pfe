import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

function homeRouteFor(role: string | undefined): string {
    switch (role) {
        case 'ROLE_ADMIN_DSI':
            return '/admin/dashboard';
        case 'ROLE_SUPPORT_PROD':
            return '/support/dashboard';
        case 'ROLE_AGENCE_SIEGE':
            return '/agence/dashboard';
        default:
            return '/login';
    }
}

/** Empêche un utilisateur déjà connecté de rester sur /login */
export const loginGuard: CanActivateFn = () => {
    const authService = inject(AuthService);
    const router = inject(Router);

    if (!authService.isAuthenticated()) {
        return true;
    }

    const user = authService.currentUser();
    const home = homeRouteFor(user?.role);
    if (home === '/login') {
        authService.clearSession();
        return true;
    }

    return router.createUrlTree([home]);
};
