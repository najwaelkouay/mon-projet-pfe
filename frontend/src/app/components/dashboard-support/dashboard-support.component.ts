import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { IncidentService } from '../../services/incident.service';
import { SidebarComponent, NavItem } from '../shared/sidebar.component';
import { IncidentResponseDTO, KnowledgeBaseRexCreateDTO, KnowledgeBaseRexDTO } from '../../models/incident.model';
import { IncidentConversationComponent } from '../shared/incident-conversation.component';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-dashboard-support',
  standalone: true,
  imports: [CommonModule, FormsModule, SidebarComponent, IncidentConversationComponent],
  styles: [`
    .page-header { padding: 48px 48px 24px; display:flex; align-items:center; justify-content:space-between; background:var(--bg-main); }
    .page-title   { font-size: 32px; font-weight: 900; color: var(--primary); letter-spacing: -0.05em; line-height: 1; }
    .page-sub     { font-size: 14px; color: var(--txt-muted); margin-top:8px; font-weight: 500; }
    
    .body { padding: 0 48px 48px; display: grid; grid-template-columns: 1fr 380px; gap: 32px; background:var(--bg-main); flex:1; }
    .left { min-width: 0; }
    .right { display: flex; flex-direction: column; gap: 24px; }

    .panel-header { padding: 24px; border-bottom: 2px solid var(--border-light); display:flex; align-items:center; justify-content:space-between; background: rgba(0, 74, 153, 0.02); }
    .panel-title { font-size: 11px; font-weight: 800; color: var(--primary); text-transform: uppercase; letter-spacing: 1.5px; }
    
    .s-btn { padding: 8px 14px; font-size: 10px; font-weight: 800; border-radius: var(--radius-sm); border: 1px solid var(--border-light); cursor: pointer; transition: all 0.3s var(--ease); text-transform: uppercase; letter-spacing: 0.5px; background: #fff; }
    .s-btn-process { background: rgba(245, 158, 11, 0.1); color: var(--warning); border-color: rgba(245, 158, 11, 0.2); }
    .s-btn-resolve { background: rgba(16, 185, 129, 0.1); color: var(--success); border-color: rgba(16, 185, 129, 0.2); }
    .s-btn-rex     { background: var(--accent-light); color: var(--primary); border-color: rgba(0, 167, 157, 0.2); }
    .s-btn:hover:not(:disabled) { transform: translateY(-2px); box-shadow: var(--shadow-sm); border-color: var(--secondary); }
    
    .ref-cell { font-family: 'JetBrains Mono', monospace; font-size: 11px; color: var(--secondary); font-weight: 700; background: var(--bg-sub); padding: 4px 8px; border-radius: 6px; border: 1px solid var(--border-light); }
    .actions-cell { display: flex; gap: 8px; flex-wrap: wrap; }

    .fi { width: 100%; background: #ffffff; border: 1px solid var(--border-strong); border-radius: 12px; color: var(--txt-main); padding: 12px 16px; font-size: 14px; outline: none; transition: all 0.3s var(--ease-in-out); }
    .fi:focus { border-color: var(--cta-green); box-shadow: var(--shadow-focus); }

    .side-card { background: var(--surface); border: 1px solid var(--border-light); border-radius: var(--radius-md); overflow:hidden; box-shadow: var(--shadow-glass); }
    .detail-row { display:flex; justify-content:space-between; align-items:center; padding: 16px 0; border-bottom: 1px solid var(--border-light); font-size: 14px; }
    .detail-row:last-child { border-bottom: none; }
    .detail-val { color: var(--primary); font-weight: 800; }
    
    .modal-overlay { position:fixed; inset:0; background:rgba(0,45,87,0.4); backdrop-filter: blur(24px); z-index:1000; display:flex; align-items:center; justify-content:center; padding:40px; }
    .modal-content { max-width:90%; max-height:90%; position:relative; box-shadow: var(--shadow-lg); border-radius: var(--radius-lg); overflow: hidden; background:white; }

    .kpi-2026 {
      padding: 32px; border-radius: var(--radius-md); position: relative; overflow: hidden;
      display: flex; flex-direction: column; gap: 8px; box-shadow: var(--shadow-md);
      transition: all 0.4s var(--ease);
    }
    .kpi-2026 .val { font-size: 40px; font-weight: 900; letter-spacing: -2px; color: white; line-height: 1; }
    .kpi-2026 .label { font-size: 12px; font-weight: 700; color: rgba(255,255,255,0.8); text-transform: uppercase; letter-spacing: 1px; }
  `],
  template: `
    <div *ngIf="toast()" [class]="'toast '+(toastType()==='success'?'toast-success':'toast-error')">
      <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" style="width:15px;height:15px;"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" [attr.d]="toastType()==='success'?'M5 13l4 4L19 7':'M6 18L18 6M6 6l12 12'"/></svg>
      {{ toast() }}
    </div>

    <div class="app-shell">
      <app-sidebar [navItems]="navItems"></app-sidebar>
      <div class="page-main">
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

        <div style="padding:0 48px; margin-bottom:48px;">
          <div class="grid-4 fade-up">
            <div class="kpi-2026" *ngFor="let k of kpis()" [style.background]="k.color">
              <p class="label">{{ k.label }}</p>
              <p class="val">{{ k.value }}</p>
              <div style="position:absolute; bottom:-10px; right:-10px; opacity:0.1;">
                <svg style="width:100px; height:100px;" fill="white" viewBox="0 0 24 24"><path d="M13 10V3L4 14h7v7l9-11h-7z"/></svg>
              </div>
            </div>
          </div>
        </div>

        <div class="body">
          <div class="left">
            <div class="card">
              <div class="panel-header">
                <span class="panel-title">Active Incidents</span>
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
                  <thead><tr><th>Ref</th><th>Type</th><th>Domain</th><th>Pri.</th><th>Status</th><th>User</th><th>Actions</th></tr></thead>
                  <tbody>
                    <tr *ngFor="let i of filtered()" (click)="select(i)" style="cursor:pointer;" [class.bg-blue-50]="selected()?.id === i.id">
                      <td><span class="ref-cell">{{ i.reference }}</span></td>
                      <td><span class="badge badge-en-cours" style="font-size:10px; background:rgba(0,51,102,0.05); color:var(--primary);">{{ i.type }}</span></td>
                      <td><span style="font-size:11px; font-weight:700; color:var(--secondary);">{{ i.domaine }}</span></td>
                      <td><span [class]="'badge badge-'+i.priorite.toLowerCase()">{{ i.priorite.substring(0,1) }}</span></td>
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
                      <td colspan="7" style="text-align:center;padding:36px;color:#334155;font-size:13px;">No incidents found</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <div class="right">
            <div class="side-card">
              <div class="panel-header">
                <span class="panel-title">⚡ Knowledge Base</span>
              </div>
              <div style="padding:16px;">
                <div style="display:flex;gap:8px;margin-bottom:12px;">
                  <input type="text" [(ngModel)]="kbCode" class="fi" placeholder="Error code..." style="flex:1;" />
                  <button (click)="searchKB()" class="btn btn-primary btn-sm">Go</button>
                </div>
                <div *ngIf="kbResult()" style="padding:12px;border-radius:10px;background:#fffbeb;border:1px solid #fde68a;">
                  <p style="font-size:11px;font-weight:800;color:#92400e;margin-bottom:4px;">{{ kbResult()!.errorCodeT24 }}</p>
                  <p style="font-size:12px;color:#78350f;margin-bottom:8px;">{{ kbResult()!.solutionText }}</p>
                  <button *ngIf="kbResult()!.attachment" (click)="viewAttachment(kbResult()!.attachment!)" class="s-btn s-btn-view btn-sm w-full" style="font-size:9px;">View Linked Document</button>
                </div>
                <div *ngIf="kbErr()" style="font-size:11px;color:var(--error);text-align:center;">{{ kbErr() }}</div>
              </div>
            </div>

            <div *ngIf="rexTarget()" class="side-card">
              <div class="panel-header" style="background:var(--secondary-light);">
                <span class="panel-title">📝 New REX</span>
              </div>
              <div style="padding:16px;">
                <form (ngSubmit)="submitRex()">
                  <input type="text" [(ngModel)]="rexF.errorCodeT24" name="code" required class="fi" style="width:100%;margin-bottom:8px;" placeholder="T24 Error Code" />
                  <textarea [(ngModel)]="rexF.solutionText" name="sol" required rows="3" class="fi" style="width:100%;margin-bottom:8px;resize:none;" placeholder="Solution..."></textarea>
                  <div style="margin-bottom:12px;">
                    <label class="page-sub" style="font-size:10px;font-weight:800;display:block;margin-bottom:4px;">Attach Document (Optional)</label>
                    <input type="file" (change)="onRexFile($event)" class="fi" style="width:100%;font-size:10px;" />
                  </div>
                  <button type="submit" class="btn btn-primary w-full" [disabled]="savingRex()">Save REX</button>
                </form>
              </div>
            </div>

            <div *ngIf="selected()&&!rexTarget()" class="side-card">
              <div class="panel-header">
                <span class="panel-title">🔍 Details</span>
              </div>
              <div style="padding:16px;">
                <div class="detail-row"><span>Ref</span><span class="detail-val">{{ selected()!.reference }}</span></div>
                <div class="detail-row"><span>Domain</span><span class="detail-val" style="color:var(--secondary);">{{ selected()!.domaine }}</span></div>
                <div class="detail-row"><span>Status</span><span class="detail-val" [style.color]="selected()!.status==='EN_COURS'?'#d97706':'#059669'">{{ selected()!.status }}</span></div>
                <div style="margin-top:10px; padding:10px; background:#f8fafc; border-radius:8px; border:1px solid var(--border);">
                  <p style="font-size:11px; font-weight:700; color:var(--t3); text-transform:uppercase; margin-bottom:4px;">Description</p>
                  <p style="font-size:12px; color:var(--primary); line-height:1.4;">{{ selected()!.description }}</p>
                </div>
                <div *ngIf="selected()!.attachment" style="margin-top:10px;">
                   <button (click)="viewAttachment(selected()!.attachment!)" class="s-btn s-btn-view w-full">View Incident Attachment</button>
                </div>

                <div *ngIf="selected()!.rex" style="margin-top:10px; padding:10px; background:#fffbeb; border-radius:8px; border:1px solid #fde68a;">
                  <p style="font-size:11px; font-weight:700; color:#92400e; text-transform:uppercase; margin-bottom:4px;">REX: {{ selected()!.rex!.errorCodeT24 }}</p>
                  <p style="font-size:12px; color:#78350f; line-height:1.4;">{{ selected()!.rex!.solutionText }}</p>
                  <button *ngIf="selected()!.rex!.attachment" (click)="viewAttachment(selected()!.rex!.attachment!)" class="s-btn s-btn-rex w-full" style="margin-top:8px; font-size:9px;">View REX Document</button>
                </div>

                <div style="margin-top:20px; border-top:1px solid var(--border); padding-top:15px;">
                   <button (click)="viewConv.set(!viewConv())" class="btn btn-ghost w-full" style="font-size:11px; color:var(--secondary);">
                      {{ viewConv() ? 'Close Conversation' : '💬 Open Incident Chat' }}
                   </button>
                   <div *ngIf="viewConv()" style="height:400px; margin-top:10px;">
                      <app-incident-conversation [incidentId]="selected()!.id" [currentUser]="auth().username"></app-incident-conversation>
                   </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal -->
    <div *ngIf="activeAttachment()" class="modal-overlay" (click)="activeAttachment.set(null)">
       <div class="modal-content" (click)="$event.stopPropagation()">
          <img *ngIf="isImage(activeAttachment()!)" [src]="activeAttachment()" style="max-width:90vw; max-height:85vh; border-radius:8px;" />
          <iframe *ngIf="!isImage(activeAttachment()!)" [src]="sanitize(activeAttachment()!)" style="width:80vw; height:80vh; background:white; border-radius:8px;"></iframe>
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
  activeAttachment = signal<string | null>(null);
  viewConv = signal(false);
  rexF: KnowledgeBaseRexCreateDTO = { errorCodeT24: '', solutionText: '', scriptContent: '', incidentId: 0 };

  auth = () => this.authSvc.currentUser()!;

  navItems: NavItem[] = [
    { label: 'Incidents', icon: `<svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.75" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zm10 0a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zm10 0a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"/></svg>`, route: '/support/dashboard' }
  ];

  constructor(private svc: IncidentService, private sanitizer: DomSanitizer, private authSvc: AuthService) { }
  ngOnInit() { this.loadAll(); }

  sanitize(url: string): SafeResourceUrl { return this.sanitizer.bypassSecurityTrustResourceUrl(url); }

  loadAll() {
    this.svc.getAllIncidents().subscribe({ next: d => this.incidents.set(d) });
    this.svc.getMTTR().subscribe({ next: d => this.mttr.set(parseFloat(d.averageMTTR_Hours.toFixed(2))) });
  }

  filtered() {
    return this.incidents().filter(i =>
      (!this.search || i.reference.toLowerCase().includes(this.search.toLowerCase()) || i.createdByUsername.toLowerCase().includes(this.search.toLowerCase())) &&
      (!this.statusF || i.status === this.statusF)
    );
  }

  kpis() {
    const all = this.incidents();
    return [
      { label: 'Total Volume', value: all.length, color: 'linear-gradient(135deg, var(--secondary) 0%, #004d4d 100%)' },
      { label: 'Pending Dispatch', value: all.filter(i => i.status === 'OUVERT').length, color: 'linear-gradient(135deg, var(--warning) 0%, #b45309 100%)' },
      { label: 'Active Investigation', value: all.filter(i => i.status === 'EN_COURS').length, color: 'linear-gradient(135deg, var(--primary) 0%, var(--secondary) 100%)' },
      { label: 'Operational MTTR (h)', value: this.mttr(), color: 'linear-gradient(135deg, #10B981 0%, #065f46 100%)' },
    ];
  }

  select(i: IncidentResponseDTO) { this.selected.set(i); this.rexTarget.set(null); this.viewConv.set(false); }
  process(i: IncidentResponseDTO) { this.svc.processIncident(i.id).subscribe({ next: () => { this.loadAll(); this.notify('Processing started', 'success'); }, error: () => this.notify('Failed to process', 'error') }); }
  resolve(i: IncidentResponseDTO) { this.svc.resolveIncident(i.id).subscribe({ next: () => { this.loadAll(); this.notify('Incident resolved', 'success'); }, error: () => this.notify('Failed to resolve', 'error') }); }
  openRex(i: IncidentResponseDTO) { this.rexTarget.set(i); this.rexF = { errorCodeT24: '', solutionText: '', scriptContent: '', incidentId: i.id }; }

  submitRex() {
    this.savingRex.set(true);
    this.svc.createRex(this.rexF).subscribe({
      next: () => { this.savingRex.set(false); this.rexTarget.set(null); this.loadAll(); this.notify('REX saved!', 'success'); },
      error: e => { this.savingRex.set(false); this.notify(e.error?.error || 'Failed to save REX', 'error'); }
    });
  }

  searchKB() {
    if (!this.kbCode.trim()) return;
    this.svc.searchRex(this.kbCode).subscribe({
      next: d => this.kbResult.set(d),
      error: () => this.kbErr.set('Not found')
    });
  }

  notify(msg: string, type: 'success' | 'error') {
    this.toast.set(msg); this.toastType.set(type);
    setTimeout(() => this.toast.set(''), 4000);
  }

  isImage(b64: string): boolean { return b64.startsWith('data:image/'); }
  viewAttachment(b64: string) {
    if (this.isImage(b64)) { this.activeAttachment.set(b64); }
    else { const win = window.open(); win?.document.write(`<iframe src="${b64}" frameborder="0" style="width:100%; height:100%;" allowfullscreen title="Attachment"></iframe>`); }
  }

  onRexFile(e: any) {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => { this.rexF.attachment = reader.result as string; };
    reader.readAsDataURL(file);
  }
}
