import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { AuthRequest, AuthResponse } from '../models/auth.model';
import { Observable, tap } from 'rxjs';
import { Router } from '@angular/router';
import { environment } from '../../environments/environment';

@Injectable({
    providedIn: 'root'
})
export class AuthService {
    private apiUrl = `${environment.apiBaseUrl}/auth`;

    currentUser = signal<AuthResponse | null>(this.getStoredUser());

    constructor(private http: HttpClient, private router: Router) { }

    login(credentials: AuthRequest): Observable<AuthResponse> {
        return this.http.post<AuthResponse>(`${this.apiUrl}/login`, credentials).pipe(
            tap(response => {
                localStorage.setItem('auth_user', JSON.stringify(response));
                this.currentUser.set(response);
            })
        );
    }

    logout(): void {
        this.clearSession();
        this.router.navigate(['/login']);
    }

    clearSession(): void {
        localStorage.removeItem('auth_user');
        this.currentUser.set(null);
    }

    isAuthenticated(): boolean {
        return !!this.currentUser()?.token;
    }

    getToken(): string | null {
        return this.currentUser()?.token ?? null;
    }

    getHomeRoute(): string | null {
        const role = this.currentUser()?.role ?? '';
        if (role.includes('ADMIN_DSI')) return '/admin/dashboard';
        if (role.includes('SUPPORT_PROD')) return '/support/dashboard';
        if (role.includes('AGENCE_SIEGE')) return '/agence/dashboard';
        return null;
    }

    private getStoredUser(): AuthResponse | null {
        try {
            const raw = localStorage.getItem('auth_user');
            return raw ? JSON.parse(raw) as AuthResponse : null;
        } catch {
            return null;
        }
    }
}
