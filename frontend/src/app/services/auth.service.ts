import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { AuthRequest, AuthResponse } from '../models/auth.model';
import { Observable, tap } from 'rxjs';
import { Router } from '@angular/router';

@Injectable({
    providedIn: 'root'
})
export class AuthService {
    private apiUrl = 'http://localhost:8081/api/auth';

    currentUser = signal<AuthResponse | null>(this.getStoredUser());

    constructor(private http: HttpClient, private router: Router) { }

    login(credentials: AuthRequest): Observable<AuthResponse> {
        return this.http.post<AuthResponse>(`${this.apiUrl}/login`, credentials).pipe(
            tap(response => {
                localStorage.setItem('auth_user', JSON.stringify(response));
                localStorage.setItem('token', response.token);
                this.currentUser.set(response);
            })
        );
    }

    logout(): void {
        localStorage.removeItem('auth_user');
        localStorage.removeItem('token');
        this.currentUser.set(null);
        this.router.navigate(['/login']);
    }

    getToken(): string | null {
        return localStorage.getItem('token');
    }

    isAuthenticated(): boolean {
        return !!this.getToken();
    }

    hasRole(role: string): boolean {
        const user = this.currentUser();
        return user ? user.role === `ROLE_${role}` : false;
    }

    private getStoredUser(): AuthResponse | null {
        const stored = localStorage.getItem('auth_user');
        return stored ? JSON.parse(stored) : null;
    }
}
