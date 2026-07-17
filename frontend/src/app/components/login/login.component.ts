import { Component, signal, OnDestroy, ElementRef, ViewChild, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { AuthRequest } from '../../models/auth.model';
import { environment } from '../../../environments/environment';

@Component({
    selector: 'app-login',
    standalone: true,
    imports: [CommonModule, FormsModule],
    styles: [`
    .login-wrap {
      display: grid;
      grid-template-columns: 1fr 1fr;
      height: 100vh;
      overflow: hidden;
    }
    /* LEFT PANEL */
    .left-panel {
      position: relative;
      background: #5a1821;
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      overflow: hidden;
      color: white;
    }
    canvas.bg-canvas {
      position: absolute;
      inset: 0;
      width: 100%; height: 100%;
      pointer-events: none;
      opacity: 0.4;
    }
    .left-content {
      position: relative; z-index: 2;
      text-align: center; padding: 40px;
    }
    .brand-icon {
      width: 140px; height: 140px; border-radius: 24px; margin: 0 auto 28px;
      display: flex; align-items: center; justify-content: center;
      background: #ffffff;
      box-shadow: 0 20px 40px rgba(0, 0, 0, 0.2);
      animation: float 4s ease-in-out infinite;
      padding: 15px;
    }
    .brand-icon img { max-width: 100%; max-height: 100%; object-fit: contain; }
    .product-name {
      font-size: 42px; font-weight: 900; letter-spacing: -2px;
      color: white; margin-bottom: 12px;
    }
    .product-sub {
      font-size: 15px; color: rgba(255, 255, 255, 0.7); line-height: 1.6; max-width: 320px; margin: 0 auto;
    }
    .feature-pills { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; margin-top: 32px; }
    .pill {
      padding: 6px 14px; border-radius: 20px; font-size: 10px; font-weight: 800;
      background: rgba(255, 255, 255, 0.1); color: white;
      border: 1px solid rgba(255, 255, 255, 0.15);
      text-transform: uppercase; letter-spacing: 0.5px;
    }

    /* RIGHT PANEL */
    .right-panel {
      background: var(--bg-main);
      display: flex; align-items: center; justify-content: center;
      padding: 60px 40px;
      position: relative; overflow: hidden;
    }
    .login-card {
      position: relative; z-index: 2;
      width: 100%; max-width: 400px;
    }
    .login-header { margin-bottom: 36px; }
    .login-title { font-size: 32px; font-weight: 900; color: var(--secondary); letter-spacing: -1px; margin-bottom: 6px; }
    .login-sub { font-size: 14px; color: var(--txt-muted); }

    .field { margin-bottom: 24px; }
    .field-label {
      display: block; font-size: 11px; font-weight: 900; color: var(--secondary);
      margin-bottom: 10px; letter-spacing: 1px; text-transform: uppercase;
    }
    .input-wrap { position: relative; }
    .field-input {
      width: 100%;
      background: white;
      border: 1.5px solid var(--border-light);
      border-radius: 12px;
      color: var(--txt-main);
      padding: 16px;
      font-size: 15px;
      font-family: inherit;
      outline: none;
      transition: all 0.3s var(--ease);
    }
    .field-input:focus {
      border-color: var(--secondary);
      box-shadow: 0 0 0 4px rgba(197, 160, 89, 0.1);
      transform: translateY(-2px);
    }
    .field-input::placeholder { color: var(--txt-dim); }
    .eye-btn {
      position: absolute; right: 16px; top: 50%; transform: translateY(-50%);
      background: none; border: none; cursor: pointer; color: var(--txt-dim);
      display: flex; align-items: center; padding: 4px; transition: color 0.3s;
    }
    .eye-btn:hover { color: var(--primary); }
    .submit-btn {
      width: 100%; padding: 18px; border-radius: 14px; font-size: 16px; font-weight: 900;
      background: var(--primary);
      color: white; border: none; cursor: pointer;
      transition: all 0.4s var(--ease);
      box-shadow: 0 12px 24px -6px rgba(138, 36, 50, 0.3);
      display: flex; align-items: center; justify-content: center; gap: 12px;
    }
    .submit-btn:hover:not(:disabled) {
      background: var(--secondary);
      transform: translateY(-4px);
      box-shadow: 0 20px 32px -8px rgba(197, 160, 89, 0.4);
    }
    .submit-btn:disabled { opacity: 0.5; cursor: not-allowed; }

    .error-box {
      padding: 16px; border-radius: 12px; margin-bottom: 24px;
      background: #fff1f2; border: 1px solid #fecdd3;
      color: var(--error); font-size: 13px; font-weight: 600; display: flex; align-items: center; gap: 10px;
    }

    .demo-accounts { margin-top: 28px; padding-top: 24px; border-top: 1px solid var(--border-light); }
    .demo-title { font-size: 11px; font-weight: 800; color: var(--txt-muted); text-transform: uppercase; letter-spacing: 0.08em; margin-bottom: 12px; }
    .demo-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
    .demo-btn {
      padding: 10px 8px; border-radius: 10px; border: 1px solid var(--border-light);
      background: white; color: var(--primary); font-size: 12px; font-weight: 800; cursor: pointer;
      transition: all 0.2s;
    }
    .demo-btn:hover { border-color: var(--secondary); background: var(--bg-sub); }
  `],
    template: `
    <div class="login-wrap">
      <!-- LEFT: animated showcase panel -->
      <div class="left-panel">
        <canvas #bgCanvas class="bg-canvas"></canvas>
        <div class="left-content fade-up">
          <div class="brand-icon">
             <img src="/logo.png" alt="Umnia Bank Logo">
          </div>
          <h1 class="product-name">Ticketing Portal</h1>
          <p class="product-sub">Portal for Core Banking Production Incidents</p>
          <div class="feature-pills">
            <span class="pill">🔐 JWT Secured</span>
            <span class="pill">⚡ Real-time</span>
            <span class="pill">📊 KPI Analytics</span>
            <span class="pill">🗂️ Knowledge Base</span>
            <span class="pill">🔔 RBAC</span>
          </div>
        </div>
      </div>

      <!-- RIGHT: login form -->
      <div class="right-panel">
        <div class="login-card">
          <div class="login-header fade-up">
            <h2 class="login-title">Welcome back</h2>
            <p class="login-sub">Sign in to your account to continue</p>
          </div>

          <div *ngIf="error()" class="error-box fade-up">
            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
            </svg>
            {{ error() }}
          </div>

          <form (ngSubmit)="onSubmit()">
            <div class="field fade-up anim-delay-1">
              <label class="field-label">Username</label>
              <input type="text" [(ngModel)]="creds.username" name="username"
                     class="field-input" placeholder="Enter your username" autocomplete="username" />
            </div>

            <div class="field fade-up anim-delay-2">
              <label class="field-label">Password</label>
              <div class="input-wrap">
                <input [type]="showPwd ? 'text' : 'password'"
                       [(ngModel)]="creds.password" name="password"
                       class="field-input" style="padding-right: 42px;"
                       placeholder="Enter your password" autocomplete="current-password" />
                <button type="button" class="eye-btn" (click)="showPwd = !showPwd">
                  <svg *ngIf="!showPwd" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/>
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/>
                  </svg>
                  <svg *ngIf="showPwd" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"/>
                  </svg>
                </button>
              </div>
            </div>

            <button type="submit" class="submit-btn fade-up anim-delay-3" [disabled]="loading()">
              <svg *ngIf="loading()" class="spin" fill="none" viewBox="0 0 24 24" style="width:18px;height:18px;">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path>
              </svg>
              {{ loading() ? 'Authenticating...' : 'Sign in →' }}
            </button>
          </form>

          <div class="demo-accounts fade-up anim-delay-3">
            <p class="demo-title">Comptes de démonstration</p>
            <div class="demo-grid">
              <button type="button" class="demo-btn" (click)="demoLogin('admin_dsi', 'Admin@1234')">Admin</button>
              <button type="button" class="demo-btn" (click)="demoLogin('support_prod', 'Support@1234')">Technicien</button>
              <button type="button" class="demo-btn" (click)="demoLogin('agence_user', 'Agence@1234')">Agence</button>
            </div>
          </div>

          
        </div>
      </div>
    </div>
  `
})
export class LoginComponent implements AfterViewInit, OnDestroy {
    @ViewChild('bgCanvas') canvasRef!: ElementRef<HTMLCanvasElement>;

    creds: AuthRequest = { username: '', password: '' };
    error = signal('');
    loading = signal(false);
    showPwd = false;
    private animId = 0;

    constructor(private auth: AuthService, private router: Router) { }

    ngAfterViewInit() { this.initCanvas(); }
    ngOnDestroy() { cancelAnimationFrame(this.animId); }

    fill(u: string, p: string) { this.creds = { username: u.trim(), password: p }; }

    demoLogin(u: string, p: string) {
        this.fill(u, p);
        this.onSubmit();
    }

    onSubmit() {
        if (!this.creds.username?.trim() || !this.creds.password || this.loading()) return;
        this.creds.username = this.creds.username.trim();
        this.loading.set(true);
        this.error.set('');
        this.auth.login(this.creds).subscribe({
            next: (r) => {
                this.loading.set(false);
                const home = this.auth.getHomeRoute();
                if (!home) {
                    this.error.set('Ce compte n\'a pas d\'espace applicatif configuré.');
                    this.auth.clearSession();
                    return;
                }
                this.router.navigateByUrl(home);
            },
            error: (e) => {
                this.loading.set(false);
                const err = e as { status?: number; error?: { error?: string; message?: string } | string };
                const status = err.status;
                const message = typeof err.error === 'string'
                    ? err.error
                    : err.error?.error || err.error?.message;
                if (status === 0) {
                    this.error.set(`Serveur inaccessible. Vérifiez que le backend tourne sur ${environment.apiBaseUrl.replace('/api', '')}`);
                } else if (status === 401 || status === 403) {
                    this.error.set(message || 'Identifiants incorrects. Utilisez les comptes de démonstration ci-dessous.');
                } else if (status === 400) {
                    this.error.set(message || 'Veuillez renseigner le nom d\'utilisateur et le mot de passe.');
                } else {
                    this.error.set(message || 'Connexion impossible. Réessayez dans quelques instants.');
                }
            }
        });
    }

    private initCanvas() {
        const canvas = this.canvasRef.nativeElement;
        const ctx = canvas.getContext('2d')!;
        let W = canvas.width = canvas.offsetWidth;
        let H = canvas.height = canvas.offsetHeight;

        const particles: { x: number; y: number; vx: number; vy: number; r: number; a: number }[] = [];
        for (let i = 0; i < 60; i++) {
            particles.push({
                x: Math.random() * W, y: Math.random() * H,
                vx: (Math.random() - 0.5) * 0.4, vy: (Math.random() - 0.5) * 0.4,
                r: Math.random() * 2 + 1, a: Math.random() * 0.5 + 0.1
            });
        }

        const draw = () => {
            ctx.clearRect(0, 0, W, H);
            // Draw connections
            particles.forEach((p, i) => {
                particles.slice(i + 1).forEach(q => {
                    const dx = p.x - q.x, dy = p.y - q.y;
                    const dist = Math.sqrt(dx * dx + dy * dy);
                    if (dist < 120) {
                        ctx.beginPath();
                        ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y);
                        ctx.strokeStyle = `rgba(197, 160, 89, ${0.3 * (1 - dist / 120)})`;
                        ctx.lineWidth = 0.8; ctx.stroke();
                    }
                });
                // Draw particle
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(197, 160, 89, ${p.a})`;
                ctx.fill();
                // Move
                p.x += p.vx; p.y += p.vy;
                if (p.x < 0 || p.x > W) p.vx *= -1;
                if (p.y < 0 || p.y > H) p.vy *= -1;
            });
            this.animId = requestAnimationFrame(draw);
        };
        draw();

        new ResizeObserver(() => {
            W = canvas.width = canvas.offsetWidth;
            H = canvas.height = canvas.offsetHeight;
        }).observe(canvas);
    }
}
