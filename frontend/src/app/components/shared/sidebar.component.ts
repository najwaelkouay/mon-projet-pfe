import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../services/auth.service';

export interface NavItem { label: string; icon: string; route: string; }

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  styles: [`
    .logo-area { display: flex; align-items: center; gap: 10px; padding: 4px 8px; margin-bottom: 28px; }
    .logo-mark {
      width: 36px; height: 36px; border-radius: 10px; flex-shrink: 0;
      background: linear-gradient(135deg, #6366f1, #8b5cf6);
      display: flex; align-items: center; justify-content: center;
      box-shadow: 0 4px 12px rgba(99,102,241,0.4);
    }
    .logo-mark svg { width: 20px; height: 20px; color: white; }
    .logo-text { line-height: 1; }
    .logo-name { font-size: 15px; font-weight: 800; color: #f1f5f9; letter-spacing: -0.3px; }
    .logo-sub  { font-size: 10px; color: #334155; font-weight: 500; margin-top: 1px; }

    .user-card {
      padding: 10px 12px; border-radius: 12px; margin-bottom: 24px;
      background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.06);
      display: flex; align-items: center; gap: 10px;
    }
    .avatar {
      width: 34px; height: 34px; border-radius: 9px; flex-shrink: 0;
      display: flex; align-items: center; justify-content: center;
      font-size: 13px; font-weight: 800; color: white;
    }
    .user-info { min-width: 0; }
    .user-name { font-size: 13px; font-weight: 600; color: #f1f5f9; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .user-role { font-size: 11px; color: #475569; margin-top: 1px; }
    .live-dot { margin-left: auto; flex-shrink: 0; }

    .nav-section-label {
      font-size: 10px; font-weight: 700; color: #334155;
      text-transform: uppercase; letter-spacing: 1px;
      padding: 0 12px; margin-bottom: 6px;
    }
    a.nav-item, div.nav-item {
      display: flex; align-items: center; gap: 10px;
      padding: 9px 12px; border-radius: 10px;
      font-size: 13px; font-weight: 500; color: #64748b;
      text-decoration: none; transition: all 0.18s;
      border: 1px solid transparent; cursor: pointer; margin-bottom: 2px;
    }
    a.nav-item:hover, div.nav-item:hover { background: rgba(255,255,255,0.05); color: #94a3b8; }
    a.nav-item.active-link { background: rgba(99,102,241,0.14); color: #a5b4fc; border-color: rgba(99,102,241,0.22); }
    .nav-icon { width: 16px; height: 16px; flex-shrink: 0; }

    .logout-btn {
      display: flex; align-items: center; gap: 10px;
      padding: 9px 12px; border-radius: 10px; width: 100%;
      font-size: 13px; font-weight: 500;
      color: #f43f5e; background: rgba(244,63,94,0.06);
      border: 1px solid rgba(244,63,94,0.12);
      cursor: pointer; transition: all 0.18s;
      font-family: 'Inter', sans-serif;
    }
    .logout-btn:hover { background: rgba(244,63,94,0.1); border-color: rgba(244,63,94,0.25); }
    .logout-btn svg { width: 16px; height: 16px; }
  `],
  template: `
    <div class="sidebar">
      <!-- Logo -->
      <div class="logo-area">
        <div class="logo-mark">
          <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"
              d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/>
          </svg>
        </div>
        <div class="logo-text">
          <div class="logo-name">T24 Ticketing</div>
          <div class="logo-sub">Core Banking</div>
        </div>
      </div>

      <!-- User Card -->
      <div class="user-card">
        <div class="avatar" [style.background]="avatarBg">{{ initial }}</div>
        <div class="user-info">
          <div class="user-name">{{ user?.username }}</div>
          <div class="user-role">{{ roleLabel }}</div>
        </div>
        <div class="live-dot dot-live"></div>
      </div>

      <!-- Nav -->
      <div class="nav-section-label">Navigation</div>
      <nav style="flex: 1; overflow-y: auto;">
        <a *ngFor="let item of navItems"
           [routerLink]="item.route"
           routerLinkActive="active-link"
           class="nav-item">
          <span class="nav-icon" [innerHTML]="item.icon"></span>
          {{ item.label }}
        </a>
      </nav>

      <!-- Footer -->
      <div style="margin-top: auto; border-top: 1px solid rgba(255,255,255,0.05); padding-top: 16px;">
        <button class="logout-btn" (click)="logout()">
          <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
              d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"/>
          </svg>
          Sign out
        </button>
      </div>
    </div>
  `
})
export class SidebarComponent {
  @Input() navItems: NavItem[] = [];

  get user() { return this.authService.currentUser(); }
  get initial() { return (this.user?.username?.[0] ?? '?').toUpperCase(); }
  get roleLabel() {
    const r = this.user?.role ?? '';
    if (r.includes('ADMIN')) return 'Admin DSI';
    if (r.includes('SUPPORT')) return 'Support Prod';
    return 'Agence';
  }
  get avatarBg() {
    const r = this.user?.role ?? '';
    if (r.includes('ADMIN')) return 'linear-gradient(135deg, #f43f5e, #e11d48)';
    if (r.includes('SUPPORT')) return 'linear-gradient(135deg, #f59e0b, #d97706)';
    return 'linear-gradient(135deg, #10b981, #059669)';
  }

  constructor(private authService: AuthService, private router: Router) { }
  logout() { this.authService.logout(); }
}
