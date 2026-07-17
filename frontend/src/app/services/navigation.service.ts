import { Injectable } from '@angular/core';
import { AuthService } from './auth.service';
import { NavItem } from '../components/shared/sidebar.component';

const ICON_DASHBOARD = '<svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 13h8V3H3v10zm10 8h8V11h-8v10zM3 21h8v-6H3v6zm10-18h8v6h-8V3z"/></svg>';
const ICON_INCIDENTS = '<svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"/></svg>';
const ICON_ASSIGN = '<svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"/></svg>';
const ICON_USERS = '<svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"/></svg>';
const ICON_AGENCIES = '<svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"/></svg>';
const ICON_DOMAINS = '<svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"/></svg>';

@Injectable({ providedIn: 'root' })
export class NavigationService {
    constructor(private auth: AuthService) { }

    getBasePrefix(): string {
        const role = this.auth.currentUser()?.role;
        if (role === 'ROLE_ADMIN_DSI') return '/admin';
        if (role === 'ROLE_SUPPORT_PROD') return '/support';
        return '/agence';
    }

    getNavItems(): NavItem[] {
        const base = this.getBasePrefix();
        const role = this.auth.currentUser()?.role;
        const items: NavItem[] = [
            { label: 'Dashboard', icon: ICON_DASHBOARD, route: `${base}/dashboard` },
            { label: 'Incidents', icon: ICON_INCIDENTS, route: `${base}/incidents` },
        ];

        if (role === 'ROLE_ADMIN_DSI' || role === 'ROLE_SUPPORT_PROD') {
            items.push({ label: 'Affectations', icon: ICON_ASSIGN, route: `${base}/affectations` });
        }

        if (role === 'ROLE_ADMIN_DSI') {
            items.push(
                { label: 'Utilisateurs', icon: ICON_USERS, route: `${base}/utilisateurs` },
                { label: 'Agences', icon: ICON_AGENCIES, route: `${base}/agences` },
                { label: 'Domaines', icon: ICON_DOMAINS, route: `${base}/domaines` },
            );
        }

        return items;
    }

    isAdmin(): boolean {
        return this.auth.currentUser()?.role === 'ROLE_ADMIN_DSI';
    }

    isSupport(): boolean {
        return this.auth.currentUser()?.role === 'ROLE_SUPPORT_PROD';
    }

    isAgence(): boolean {
        return this.auth.currentUser()?.role === 'ROLE_AGENCE_SIEGE';
    }
}
