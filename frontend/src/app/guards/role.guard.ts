import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const roleGuard: CanActivateFn = (route) => {
    const authService = inject(AuthService);
    const router = inject(Router);

    // Support both singular `role` and array `roles` in route data
    const routeRole: string | undefined = route.data['role'];
    const routeRoles: string[] | undefined = route.data['roles'];

    const user = authService.currentUser();
    if (!user) {
        router.navigate(['/login']);
        return false;
    }

    const userRole = user.role; // e.g. "ROLE_ADMIN_DSI"

    const allowed = routeRole
        ? userRole === routeRole
        : (routeRoles ? routeRoles.includes(userRole) : true);

    if (!allowed) {
        // Redirect to their actual dashboard
        if (userRole === 'ROLE_ADMIN_DSI') router.navigate(['/admin/dashboard']);
        else if (userRole === 'ROLE_SUPPORT_PROD') router.navigate(['/support/dashboard']);
        else router.navigate(['/agence/dashboard']);
        return false;
    }

    return true;
};
