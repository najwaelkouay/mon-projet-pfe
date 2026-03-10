import { Component, signal, OnInit, OnDestroy, ElementRef, ViewChild, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { AuthRequest } from '../../models/auth.model';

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
      background: #050810;
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      overflow: hidden;
    }
    canvas.bg-canvas {
      position: absolute;
      inset: 0;
      width: 100%; height: 100%;
      pointer-events: none;
    }
    .left-content {
      position: relative; z-index: 2;
      text-align: center; padding: 40px;
    }
    .brand-icon {
      width: 72px; height: 72px; border-radius: 20px; margin: 0 auto 28px;
      display: flex; align-items: center; justify-content: center;
      background: linear-gradient(135deg, #6366f1, #8b5cf6);
      box-shadow: 0 0 60px rgba(99,102,241,0.5);
      animation: float 4s ease-in-out infinite;
    }
    .brand-icon svg { width: 36px; height: 36px; color: white; }
    .product-name {
      font-size: 36px; font-weight: 900; letter-spacing: -1.5px;
      background: linear-gradient(135deg, #fff 0%, #a5b4fc 100%);
      -webkit-background-clip: text; -webkit-text-fill-color: transparent;
      background-clip: text; margin-bottom: 12px;
    }
    .product-sub {
      font-size: 14px; color: #64748b; line-height: 1.6; max-width: 280px; margin: 0 auto;
    }
    .feature-pills { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; margin-top: 32px; }
    .pill {
      padding: 6px 14px; border-radius: 20px; font-size: 12px; font-weight: 500;
      background: rgba(99,102,241,0.12); color: #a5b4fc;
      border: 1px solid rgba(99,102,241,0.2);
    }

    /* RIGHT PANEL */
    .right-panel {
      background: #080d1a;
      display: flex; align-items: center; justify-content: center;
      padding: 60px 40px;
      position: relative; overflow: hidden;
    }
    .right-panel::before {
      content: ''; position: absolute; top: -50%; right: -30%;
      width: 500px; height: 500px; border-radius: 50%;
      background: radial-gradient(circle, rgba(139,92,246,0.08) 0%, transparent 70%);
      pointer-events: none;
    }
    .login-card {
      position: relative; z-index: 2;
      width: 100%; max-width: 400px;
    }
    .login-header { margin-bottom: 36px; }
    .login-title { font-size: 26px; font-weight: 800; letter-spacing: -0.5px; margin-bottom: 6px; }
    .login-sub { font-size: 14px; color: #64748b; }

    .field { margin-bottom: 20px; }
    .field-label {
      display: block; font-size: 12px; font-weight: 600; color: #94a3b8;
      margin-bottom: 8px; letter-spacing: 0.4px;
    }
    .input-wrap { position: relative; }
    .field-input {
      width: 100%;
      background: rgba(255,255,255,0.04);
      border: 1px solid rgba(255,255,255,0.08);
      border-radius: 12px;
      color: #f1f5f9;
      padding: 12px 16px;
      font-size: 14px;
      font-family: 'Inter', sans-serif;
      outline: none;
      transition: all 0.25s;
    }
    .field-input:focus {
      border-color: #6366f1;
      background: rgba(99,102,241,0.06);
      box-shadow: 0 0 0 4px rgba(99,102,241,0.1);
    }
    .field-input::placeholder { color: #334155; }
    .eye-btn {
      position: absolute; right: 12px; top: 50%; transform: translateY(-50%);
      background: none; border: none; cursor: pointer; color: #475569;
      display: flex; align-items: center; padding: 4px;
      transition: color 0.2s;
    }
    .eye-btn:hover { color: #94a3b8; }
    .eye-btn svg { width: 16px; height: 16px; }

    .submit-btn {
      width: 100%; padding: 13px; border-radius: 12px; font-size: 15px; font-weight: 700;
      background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
      color: white; border: none; cursor: pointer;
      transition: all 0.25s;
      box-shadow: 0 4px 20px rgba(99,102,241,0.35);
      display: flex; align-items: center; justify-content: center; gap: 8px;
      font-family: 'Inter', sans-serif;
      letter-spacing: 0.2px;
    }
    .submit-btn:hover:not(:disabled) {
      transform: translateY(-2px);
      box-shadow: 0 8px 30px rgba(99,102,241,0.5);
    }
    .submit-btn:disabled { opacity: 0.5; cursor: not-allowed; }

    .error-box {
      padding: 12px 14px; border-radius: 10px; margin-bottom: 20px;
      background: rgba(244,63,94,0.1); border: 1px solid rgba(244,63,94,0.25);
      color: #fda4af; font-size: 13px; display: flex; align-items: center; gap: 8px;
    }
    .error-box svg { width: 15px; height: 15px; flex-shrink: 0; }

    .demo-section { margin-top: 28px; }
    .demo-label { font-size: 11px; color: #334155; text-align: center; margin-bottom: 12px; letter-spacing: 0.5px; text-transform: uppercase; }
    .demo-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
    .demo-btn {
      padding: 10px 8px; border-radius: 10px; font-size: 11px; font-weight: 600;
      border: none; cursor: pointer; text-align: center; transition: all 0.2s;
      font-family: 'Inter', sans-serif;
    }
    .demo-admin   { background: rgba(99,102,241,0.1);  color: #a5b4fc; border: 1px solid rgba(99,102,241,0.2); }
    .demo-support { background: rgba(245,158,11,0.1);  color: #fde68a; border: 1px solid rgba(245,158,11,0.2); }
    .demo-agence  { background: rgba(16,185,129,0.1);   color: #a7f3d0; border: 1px solid rgba(16,185,129,0.2); }
    .demo-btn:hover { transform: translateY(-1px); filter: brightness(1.1); }
    .demo-btn p:first-child { font-size: 13px; margin-bottom: 2px; }
    .demo-btn span { font-size: 10px; opacity: 0.7; font-weight: 400; }
  `],
    template: `
    <div class="login-wrap">
      <!-- LEFT: animated showcase panel -->
      <div class="left-panel">
        <canvas #bgCanvas class="bg-canvas"></canvas>
        <div class="left-content fade-up">
          <div class="brand-icon">
            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"
                d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/>
            </svg>
          </div>
          <h1 class="product-name">T24 Ticketing</h1>
          <p class="product-sub">Production Incident Management System for T24 Core Banking</p>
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

          <div class="demo-section fade-up anim-delay-4">
            <p class="demo-label">Quick access — demo accounts</p>
            <div class="demo-grid">
              <button class="demo-btn demo-admin" (click)="fill('admin_dsi','Admin@1234')">
                <p>🔴 Admin DSI</p>
                <span>admin_dsi</span>
              </button>
              <button class="demo-btn demo-support" (click)="fill('support_prod','Support@1234')">
                <p>🟡 Support</p>
                <span>support_prod</span>
              </button>
              <button class="demo-btn demo-agence" (click)="fill('agence_user','Agence@1234')">
                <p>🟢 Agence</p>
                <span>agence_user</span>
              </button>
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

    fill(u: string, p: string) { this.creds = { username: u, password: p }; }

    onSubmit() {
        if (!this.creds.username || !this.creds.password) return;
        this.loading.set(true); this.error.set('');
        this.auth.login(this.creds).subscribe({
            next: (r) => {
                if (r.role === 'ROLE_ADMIN_DSI') this.router.navigate(['/admin/dashboard']);
                else if (r.role === 'ROLE_SUPPORT_PROD') this.router.navigate(['/support/dashboard']);
                else this.router.navigate(['/agence/dashboard']);
            },
            error: () => { this.loading.set(false); this.error.set('Invalid credentials. Please try again.'); }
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
                        ctx.strokeStyle = `rgba(99,102,241,${0.15 * (1 - dist / 120)})`;
                        ctx.lineWidth = 0.8; ctx.stroke();
                    }
                });
                // Draw particle
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(99,102,241,${p.a})`;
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
