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
    :host {
      display: flex;
      flex-shrink: 0;
      width: 280px;
      height: 100%;
      min-height: 0;
    }

    .sidebar {
      width: 100%;
      height: 100%;
      min-height: 0;
      display: flex;
      flex-direction: column;
    }

    .logo-area { display: flex; align-items: center; gap: 16px; padding: 0 8px; margin-bottom: 32px; flex-shrink: 0; }
    .logo-mark {
      width: 52px; height: 52px; border-radius: 14px; flex-shrink: 0;
      background: var(--bg-sub);
      display: flex; align-items: center; justify-content: center;
      box-shadow: var(--shadow-sm);
      padding: 8px;
    }
    .logo-mark img { width: 100%; height: 100%; object-fit: contain; }
    .logo-text { line-height: 1; }
    .logo-name { font-size: 20px; font-weight: 900; color: var(--primary); letter-spacing: -0.04em; }
    .logo-sub  { font-size: 11px; color: var(--secondary); font-weight: 800; margin-top: 4px; text-transform: uppercase; letter-spacing: 0.2em; }

    .user-card {
      padding: 20px; border-radius: var(--radius-md); margin-bottom: 24px;
      background: white;
      border: 1px solid var(--border-light);
      display: flex; align-items: center; gap: 14px;
      box-shadow: var(--shadow-sm);
      flex-shrink: 0;
    }
    .avatar {
      width: 48px; height: 48px; border-radius: 12px; flex-shrink: 0;
      display: flex; align-items: center; justify-content: center;
      font-size: 16px; font-weight: 900; color: white;
      box-shadow: var(--shadow-md);
    }
    .user-info { min-width: 0; }
    .user-name { font-size: 15px; font-weight: 800; color: var(--txt-main); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; letter-spacing: -0.02em; }
    .user-role { font-size: 11px; color: var(--txt-muted); margin-top: 4px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.1em; }
    
    .nav-section-label {
      font-size: 10px; font-weight: 900; color: var(--txt-dim);
      text-transform: uppercase; letter-spacing: 0.2em;
      padding: 0 12px; margin-bottom: 12px;
      flex-shrink: 0;
    }
    .nav-scroll {
      flex: 1;
      min-height: 0;
      overflow-y: auto;
      margin-bottom: 16px;
    }
    a.nav-item {
      display: flex; align-items: center; gap: 14px;
      padding: 14px 18px; border-radius: 12px;
      font-size: 14px; font-weight: 700; color: var(--txt-muted);
      text-decoration: none; transition: all 0.4s var(--ease);
      margin-bottom: 8px;
      position: relative;
    }
    a.nav-item:hover { color: var(--primary); background: rgba(138, 36, 50, 0.05); transform: translateX(6px); }
    a.nav-item.active-link { 
      background: rgba(138, 36, 50, 0.08); 
      color: var(--primary); 
      box-shadow: inset 0 0 0 1px rgba(138, 36, 50, 0.1);
    }
    a.nav-item.active-link::before {
      content: ''; position: absolute; left: 0; top: 30%; bottom: 30%; width: 4px; border-radius: 0 4px 4px 0; background: var(--primary);
    }

    .nav-icon { width: 22px; height: 22px; flex-shrink: 0; opacity: 0.5; transition: all 0.3s; }
    a.nav-item:hover .nav-icon, a.nav-item.active-link .nav-icon { opacity: 1; color: var(--primary); }

    .logout-btn {
      display: flex; align-items: center; justify-content: center; gap: 10px;
      padding: 14px 20px; border-radius: var(--radius-md); width: 100%;
      font-size: 14px; font-weight: 800;
      color: var(--error); background: rgba(225,29,72,0.04);
      border: 1px solid rgba(225,29,72,0.15);
      cursor: pointer; transition: all 0.3s;
      font-family: inherit;
      flex-shrink: 0;
    }
    .logout-btn:hover { background: rgba(225,29,72,0.1); border-color: var(--error); }
    .logout-btn svg { width: 18px; height: 18px; }

    .sidebar-footer {
      flex-shrink: 0;
      border-top: 1px solid var(--border-light);
      padding-top: 16px;
    }

    .switch-hint {
      font-size: 11px;
      color: var(--txt-muted);
      text-align: center;
      margin-top: 10px;
      line-height: 1.4;
    }
  `],
  template: `
    <div class="sidebar">
      <!-- Logo -->
      <div class="logo-area">
        <div class="logo-mark">
           <img src="/logo.png" alt="Logo">
        </div>
        <div class="logo-text">
          <div class="logo-name">Umnia Bank</div>
          <div class="logo-sub">Prod Ticketing</div>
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
      <nav class="nav-scroll">
        <a *ngFor="let item of navItems"
           [routerLink]="item.route"
           routerLinkActive="active-link"
           class="nav-item">
          <span class="nav-icon" [innerHTML]="item.icon"></span>
          {{ item.label }}
        </a>
      </nav>

      <!-- Footer -->
      <div class="sidebar-footer">
        <button type="button" class="logout-btn" (click)="logout()">
          <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
              d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"/>
          </svg>
          Déconnexion
        </button>
        <p class="switch-hint">Pour changer d'utilisateur, déconnectez-vous puis reconnectez-vous.</p>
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
    if (r.includes('ADMIN')) return 'Administrateur';
    if (r.includes('SUPPORT')) return 'Technicien';
    return 'Agence';
  }
  get avatarBg() {
    const r = this.user?.role ?? '';
    if (r.includes('ADMIN')) return '#E11D48'; // Keep admin Red as in screenshot
    if (r.includes('SUPPORT')) return 'var(--accent)';
    return 'var(--primary)';
  }

  constructor(private authService: AuthService, private router: Router) { }
  logout() { this.authService.logout(); }
}
