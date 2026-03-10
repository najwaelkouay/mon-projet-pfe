import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IncidentService } from '../../services/incident.service';
import { SidebarComponent, NavItem } from '../shared/sidebar.component';
import { IncidentResponseDTO, KnowledgeBaseRexCreateDTO, KnowledgeBaseRexDTO } from '../../models/incident.model';

@Component({
  selector: 'app-dashboard-support',
  standalone: true,
  imports: [CommonModule, FormsModule, SidebarComponent],
  styles: [`
    .page-header { padding: 28px 32px 20px; display:flex; align-items:center; justify-content:space-between; }
    .page-title   { font-size: 22px; font-weight: 800; letter-spacing:-0.5px; }
    .page-sub     { font-size: 13px; color: #64748b; margin-top:3px; }
    .body { padding: 0 32px 32px; display: grid; grid-template-columns: 1fr 320px; gap: 20px; }
    .left { min-width: 0; }
    .right { display: flex; flex-direction: column; gap: 16px; }

    .panel-header { padding: 16px 20px; border-bottom: 1px solid rgba(255,255,255,0.05); display:flex; align-items:center; justify-content:space-between; }
    .panel-title { font-size: 13px; font-weight: 700; color: #f1f5f9; }
    .s-btn { padding: 5px 11px; font-size: 11px; font-weight: 600; border-radius: 7px; border: none; cursor: pointer; font-family: 'Inter', sans-serif; transition: all 0.2s; }
    .s-btn-process { background: rgba(245,158,11,0.12); color: #fbbf24; border: 1px solid rgba(245,158,11,0.2); }
    .s-btn-resolve { background: rgba(16,185,129,0.12); color: #6ee7b7; border: 1px solid rgba(16,185,129,0.2); }
    .s-btn-rex     { background: rgba(99,102,241,0.12);  color: #a5b4fc; border: 1px solid rgba(99,102,241,0.2); }
    .s-btn-view    { background: rgba(255,255,255,0.05); color: #94a3b8; border: 1px solid rgba(255,255,255,0.07); }
    .s-btn:hover   { filter: brightness(1.15); transform: translateY(-1px); }
    .ref-cell { font-family: 'JetBrains Mono', monospace; font-size: 11px; color: #818cf8; font-weight: 600; }
    .actions-cell { display: flex; gap: 5px; flex-wrap: wrap; }

    .filter-row { display:flex; gap:8px; }
    .fi { background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.07); border-radius: 8px; color: #f1f5f9; padding: 7px 11px; font-size: 12px; font-family: 'Inter', sans-serif; outline: none; transition: border-color 0.2s; }
    .fi:focus { border-color: #6366f1; }
    .fi::placeholder { color: #334155; }
    select.fi option { background: #0d1424; }

    /* Right panel cards */
    .side-card { background: #0d1424; border: 1px solid rgba(255,255,255,0.07); border-radius: 14px; overflow:hidden; }
    .side-title { font-size: 12px; font-weight: 700; color: #94a3b8; text-transform: uppercase; letter-spacing: 0.6px; margin-bottom: 12px; }
    .detail-row { display:flex; justify-content:space-between; align-items:center; padding: 7px 0; border-bottom: 1px solid rgba(255,255,255,0.04); font-size: 12px; }
    .detail-row:last-child { border-bottom: none; }
    .detail-key { color: #475569; }
    .detail-val { color: #e2e8f0; font-weight: 500; }
  `],
  template: `
    <div *ngIf="toast()" [class]="'toast '+(toastType()==='success'?'toast-success':'toast-error')">
      <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" style="width:15px;height:15px;"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" [attr.d]="toastType()==='success'?'M5 13l4 4L19 7':'M6 18L18 6M6 6l12 12'"/></svg>
      {{ toast() }}
    </div>

    <div class="app-shell">
      <app-sidebar [navItems]="navItems"></app-sidebar>
      <div class="page-main">

        <!-- Header -->
        <div class="page-header">
          <div>
            <h1 class="page-title">Support Dashboard</h1>
            <p class="page-sub">Manage incoming incidents and document resolutions</p>
          </div>
          <button (click)="loadAll()" class="btn btn-ghost" style="font-size:12px;">
            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" style="width:14px;height:14px;"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/></svg>
            Refresh
          </button>
        </div>

        <!-- KPIs -->
        <div style="padding:0 32px;margin-bottom:20px;">
          <div class="grid-5">
            <div class="kpi fade-up" *ngFor="let k of kpis()">
              <p class="kpi-label">{{ k.label }}</p>
              <p class="kpi-value" [style.color]="k.color">{{ k.value }}</p>
            </div>
          </div>
        </div>

        <div class="body">
          <!-- LEFT: Incident Table -->
          <div class="left">
            <div class="card">
              <div class="panel-header">
                <span class="panel-title">All Incidents</span>
                <div class="filter-row">
                  <input type="text" [(ngModel)]="search" class="fi" placeholder="🔍 Search..." style="width:160px;" />
                  <select [(ngModel)]="statusF" class="fi" style="width:125px;">
                    <option value="">All Status</option>
                    <option value="OUVERT">Ouvert</option>
                    <option value="EN_COURS">En Cours</option>
                    <option value="RESOLU">Résolu</option>
                    <option value="CLOTURE">Clôturé</option>
                  </select>
                </div>
              </div>
              <div style="overflow:auto; max-height:520px;">
                <table class="tbl">
                  <thead><tr><th>Ref</th><th>Type</th><th>Priority</th><th>Status</th><th>User</th><th>Actions</th></tr></thead>
                  <tbody>
                    <tr *ngFor="let i of filtered()" (click)="select(i)" style="cursor:pointer;">
                      <td><span class="ref-cell">{{ i.reference }}</span></td>
                      <td><span class="badge badge-en-cours" style="font-size:10px;">{{ i.type }}</span></td>
                      <td><span [class]="'badge badge-'+i.priorite.toLowerCase()">{{ i.priorite }}</span></td>
                      <td><span [class]="'badge badge-'+(i.status==='EN_COURS'?'en-cours':i.status.toLowerCase())">{{ i.status | titlecase }}</span></td>
                      <td style="font-size:12px;color:#64748b;">{{ i.createdByUsername }}</td>
                      <td>
                        <div class="actions-cell" (click)="$event.stopPropagation()">
                          <button *ngIf="i.status==='OUVERT'"   class="s-btn s-btn-process" (click)="process(i)">Process</button>
                          <button *ngIf="i.status==='EN_COURS'" class="s-btn s-btn-resolve" (click)="resolve(i)">Resolve</button>
                          <button *ngIf="i.status==='RESOLU'&&!i.rex" class="s-btn s-btn-rex" (click)="openRex(i)">+ REX</button>
                          <button class="s-btn s-btn-view" (click)="select(i)">View</button>
                        </div>
                      </td>
                    </tr>
                    <tr *ngIf="filtered().length===0">
                      <td colspan="6" style="text-align:center;padding:36px;color:#334155;font-size:13px;">No incidents found</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <!-- RIGHT -->
          <div class="right">
            <!-- KB Search -->
            <div class="side-card">
              <div class="panel-header">
                <span class="panel-title">
                  <span style="color:#818cf8;">⚡</span> Knowledge Base
                </span>
              </div>
              <div style="padding:16px;">
                <p class="side-title">Search REX</p>
                <div style="display:flex;gap:8px;margin-bottom:12px;">
                  <input type="text" [(ngModel)]="kbCode" class="fi" placeholder="T24 Error code..." style="flex:1;" />
                  <button (click)="searchKB()" class="btn btn-primary btn-sm">Go</button>
                </div>
                <div *ngIf="kbResult()" style="padding:12px;border-radius:10px;background:rgba(16,185,129,0.07);border:1px solid rgba(16,185,129,0.2);">
                  <p style="font-size:11px;font-weight:700;color:#34d399;font-family:'JetBrains Mono',monospace;margin-bottom:6px;">{{ kbResult()!.errorCodeT24 }}</p>
                  <p style="font-size:12px;color:#a7f3d0;line-height:1.5;">{{ kbResult()!.solutionText }}</p>
                  <p *ngIf="kbResult()!.scriptContent" style="font-size:11px;color:#6ee7b7;margin-top:8px;font-family:'JetBrains Mono',monospace;background:rgba(0,0,0,0.2);padding:8px;border-radius:6px;white-space:pre-wrap;">{{ kbResult()!.scriptContent }}</p>
                </div>
                <div *ngIf="kbErr()" style="padding:10px;border-radius:8px;background:rgba(244,63,94,0.07);border:1px solid rgba(244,63,94,0.2);font-size:12px;color:#fda4af;">{{ kbErr() }}</div>
              </div>
            </div>

            <!-- REX Form -->
            <div *ngIf="rexTarget()" class="side-card" style="border-color:rgba(99,102,241,0.25);animation:fadeUp 0.3s ease;">
              <div class="panel-header" style="border-color:rgba(99,102,241,0.15);">
                <span class="panel-title"><span style="color:#818cf8;">📝</span> New REX Entry</span>
                <button (click)="rexTarget.set(null)" class="btn btn-ghost btn-sm">✕</button>
              </div>
              <div style="padding:16px;">
                <p style="font-size:11px;color:#475569;margin-bottom:12px;">For: <span style="color:#818cf8;font-family:'JetBrains Mono',monospace;">{{ rexTarget()!.reference }}</span></p>
                <form (ngSubmit)="submitRex()">
                  <div style="margin-bottom:10px;">
                    <label class="input-label">T24 Error Code</label>
                    <input type="text" [(ngModel)]="rexF.errorCodeT24" name="code" required class="input" style="font-size:12px;padding:8px 12px;font-family:'JetBrains Mono',monospace;" placeholder="ERR-XXXX" />
                  </div>
                  <div style="margin-bottom:10px;">
                    <label class="input-label">Solution Applied</label>
                    <textarea [(ngModel)]="rexF.solutionText" name="sol" required rows="3" class="input" style="font-size:12px;padding:8px 12px;resize:none;" placeholder="Describe the solution..."></textarea>
                  </div>
                  <div style="margin-bottom:14px;">
                    <label class="input-label">Script / Commands (optional)</label>
                    <textarea [(ngModel)]="rexF.scriptContent" name="script" rows="2" class="input" style="font-size:12px;padding:8px 12px;resize:none;font-family:'JetBrains Mono',monospace;" placeholder="SELECT ... / UPDATE ..."></textarea>
                  </div>
                  <div style="display:flex;gap:8px;">
                    <button type="submit" class="btn btn-primary" style="flex:1;font-size:12px;padding:8px;" [disabled]="savingRex()">
                      <svg *ngIf="savingRex()" class="spin" fill="none" viewBox="0 0 24 24" style="width:12px;height:12px;"><circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" class="opacity-25"></circle><path fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" class="opacity-75"></path></svg>
                      Save REX
                    </button>
                    <button type="button" (click)="rexTarget.set(null)" class="btn btn-ghost" style="font-size:12px;padding:8px 12px;">Cancel</button>
                  </div>
                </form>
              </div>
            </div>

            <!-- Incident Detail -->
            <div *ngIf="selected()&&!rexTarget()" class="side-card" style="animation:fadeUp 0.3s ease;">
              <div class="panel-header">
                <span class="panel-title">🔍 Incident Detail</span>
                <button (click)="selected.set(null)" class="btn btn-ghost btn-sm">✕</button>
              </div>
              <div style="padding:16px;">
                <div class="detail-row"><span class="detail-key">Reference</span><span class="detail-val mono" style="font-size:11px;color:#818cf8;">{{ selected()!.reference }}</span></div>
                <div class="detail-row"><span class="detail-key">Type</span><span class="badge badge-en-cours" style="font-size:10px;">{{ selected()!.type }}</span></div>
                <div class="detail-row"><span class="detail-key">Priority</span><span [class]="'badge badge-'+selected()!.priorite.toLowerCase()">{{ selected()!.priorite }}</span></div>
                <div class="detail-row"><span class="detail-key">Status</span><span [class]="'badge badge-'+(selected()!.status==='EN_COURS'?'en-cours':selected()!.status.toLowerCase())">{{ selected()!.status }}</span></div>
                <div class="detail-row"><span class="detail-key">Reported By</span><span class="detail-val">{{ selected()!.createdByUsername }}</span></div>
                <div class="detail-row"><span class="detail-key">Handler</span><span class="detail-val">{{ selected()!.handledByUsername || '—' }}</span></div>
                <div style="margin-top:12px;padding:10px;border-radius:8px;background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.05);">
                  <p style="font-size:11px;color:#475569;margin-bottom:6px;">Description</p>
                  <p style="font-size:12px;color:#cbd5e1;line-height:1.6;">{{ selected()!.description }}</p>
                </div>
                <div *ngIf="selected()!.rex" style="margin-top:12px;padding:10px;border-radius:8px;background:rgba(16,185,129,0.06);border:1px solid rgba(16,185,129,0.15);">
                  <p style="font-size:11px;color:#34d399;font-weight:700;margin-bottom:4px;">✓ REX Documented</p>
                  <p style="font-size:11px;color:#a7f3d0;">{{ selected()!.rex!.errorCodeT24 }}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `
})
export class DashboardSupportComponent implements OnInit {
  incidents = signal<IncidentResponseDTO[]>([]);
  toast = signal(''); toastType = signal<'success' | 'error'>('success');
  search = ''; statusF = '';
  kbCode = ''; kbResult = signal<KnowledgeBaseRexDTO | null>(null); kbErr = signal('');
  selected = signal<IncidentResponseDTO | null>(null);
  rexTarget = signal<IncidentResponseDTO | null>(null);
  savingRex = signal(false);
  mttr = signal(0);
  rexF: KnowledgeBaseRexCreateDTO = { errorCodeT24: '', solutionText: '', scriptContent: '', incidentId: 0 };

  navItems: NavItem[] = [
    { label: 'Dashboard', icon: `<svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.75" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zm10 0a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zm10 0a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"/></svg>`, route: '/support/dashboard' }
  ];

  constructor(private svc: IncidentService) { }
  ngOnInit() { this.loadAll(); }

  loadAll() {
    this.svc.getAllIncidents().subscribe({ next: d => this.incidents.set(d) });
    this.svc.getMTTR().subscribe({ next: d => this.mttr.set(parseFloat(d.averageMTTR_Hours.toFixed(2))) });
  }

  filtered() {
    return this.incidents().filter(i =>
      (!this.search || i.reference.includes(this.search) || i.createdByUsername.toLowerCase().includes(this.search.toLowerCase())) &&
      (!this.statusF || i.status === this.statusF)
    );
  }

  kpis() {
    const all = this.incidents();
    return [
      { label: 'Total', value: all.length, color: '#818cf8' },
      { label: 'Ouvert', value: all.filter(i => i.status === 'OUVERT').length, color: '#fbbf24' },
      { label: 'En Cours', value: all.filter(i => i.status === 'EN_COURS').length, color: '#67e8f9' },
      { label: 'Résolu', value: all.filter(i => i.status === 'RESOLU').length, color: '#6ee7b7' },
      { label: 'MTTR (h)', value: this.mttr(), color: '#34d399' },
    ];
  }

  select(i: IncidentResponseDTO) { this.selected.set(i); this.rexTarget.set(null); }
  process(i: IncidentResponseDTO) { this.svc.processIncident(i.id).subscribe({ next: () => { this.loadAll(); this.notify('Incident is now being processed', 'success'); }, error: () => this.notify('Failed to process', 'error') }); }
  resolve(i: IncidentResponseDTO) { this.svc.resolveIncident(i.id).subscribe({ next: () => { this.loadAll(); this.notify('Incident resolved successfully', 'success'); }, error: () => this.notify('Failed to resolve', 'error') }); }
  openRex(i: IncidentResponseDTO) { this.rexTarget.set(i); this.rexF = { errorCodeT24: '', solutionText: '', scriptContent: '', incidentId: i.id }; }

  submitRex() {
    this.savingRex.set(true);
    this.svc.createRex(this.rexF).subscribe({
      next: () => { this.savingRex.set(false); this.rexTarget.set(null); this.loadAll(); this.notify('REX saved successfully!', 'success'); },
      error: e => { this.savingRex.set(false); this.notify(e.error?.error || 'Failed to save REX', 'error'); }
    });
  }

  searchKB() {
    if (!this.kbCode.trim()) return;
    this.kbErr.set(''); this.kbResult.set(null);
    this.svc.searchRex(this.kbCode).subscribe({
      next: d => this.kbResult.set(d),
      error: () => this.kbErr.set('No REX found for code: ' + this.kbCode)
    });
  }

  notify(msg: string, type: 'success' | 'error') {
    this.toast.set(msg); this.toastType.set(type);
    setTimeout(() => this.toast.set(''), 4000);
  }
}
