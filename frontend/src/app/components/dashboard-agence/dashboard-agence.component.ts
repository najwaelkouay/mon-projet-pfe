import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DomSanitizer } from '@angular/platform-browser';
import { IncidentService } from '../../services/incident.service';
import { SidebarComponent, NavItem } from '../shared/sidebar.component';
import { IncidentCreateDTO, IncidentPriority, IncidentResponseDTO, IncidentTypeDTO, DomaineDTO } from '../../models/incident.model';
import { IncidentConversationComponent } from '../shared/incident-conversation.component';
import { AuthService } from '../../services/auth.service';

const ICONS = {
  incidents: `<svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.75" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"/></svg>`,
};

@Component({
  selector: 'app-dashboard-agence',
  standalone: true,
  imports: [CommonModule, FormsModule, SidebarComponent, IncidentConversationComponent],
  styles: [`
    .page-header { padding: 48px 48px 24px; display: flex; flex-direction: column; gap: 8px; background:var(--bg-main); }
    .content-area { padding: 0 48px 48px; background:var(--bg-main); flex:1; }
    
    .form-overlay {
      background: #ffffff; border: 1px solid var(--border-light);
      border-radius: var(--radius-md); padding: 40px; margin-bottom: 40px;
      box-shadow: var(--shadow-lg);
      border-top: 4px solid var(--secondary);
    }
    
    .action-card {
      background: var(--surface); border: 1px solid var(--border-light); border-radius: var(--radius-md); padding: 24px;
      display: flex; flex-direction: column; align-items: center; gap: 12px;
      cursor: pointer; transition: all 0.4s var(--ease);
      box-shadow: var(--shadow-glass);
    }
    .action-card:hover { transform: translateY(-8px); box-shadow: var(--shadow-lg); border-color: var(--secondary); }
    .action-card svg { width: 32px; height: 32px; }
    .action-label { font-size: 11px; font-weight: 800; color: var(--primary); text-transform: uppercase; letter-spacing: 0.1em; }
    
    .kpi-2026 {
      padding: 32px; border-radius: var(--radius-md); position: relative; overflow: hidden;
      display: flex; flex-direction: column; gap: 8px; box-shadow: var(--shadow-md);
      transition: all 0.4s var(--ease);
    }
    .kpi-2026:hover { transform: translateY(-4px); box-shadow: var(--shadow-lg); }
    .kpi-2026 .val { font-size: 40px; font-weight: 900; letter-spacing: -2px; color: white; line-height: 1; }
    .kpi-2026 .label { font-size: 12px; font-weight: 700; color: rgba(255,255,255,0.8); text-transform: uppercase; letter-spacing: 1px; }

    .side-panel-2026 { 
      background: var(--surface); backdrop-filter: var(--blur); 
      border-left: 1px solid var(--border-light); width: 480px; 
      display: flex; flex-direction: column; overflow: hidden; 
      box-shadow: -20px 0 80px rgba(0,45,87,0.08); 
    }
  `],
  template: `
    <div *ngIf="toast()" [class]="'toast ' + (toastType()==='success'?'toast-success':'toast-error')">
      <svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" [attr.d]="toastType()==='success'?'M5 13l4 4L19 7':'M6 18L18 6M6 6l12 12'"/></svg>
      {{ toast() }}
    </div>

    <div class="app-shell" style="display:flex;">
      <app-sidebar [navItems]="navItems"></app-sidebar>

      <div class="page-main" style="flex:1;">
        <!-- Header -->
        <div class="page-header">
          <div style="display:flex; align-items:center; justify-content:space-between;">
            <div>
              <h1 class="page-title">My Incidents</h1>
              <p class="page-sub">Report and track your T24 production incidents</p>
            </div>
            <button (click)="toggleForm()" class="btn btn-primary">
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" style="width:15px;height:15px;">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" [attr.d]="showForm()?'M6 18L18 6M6 6l12 12':'M12 4v16m8-8H4'"/>
              </svg>
              {{ showForm() ? 'Cancel' : 'Report Incident' }}
            </button>
          </div>
        </div>

        <div class="content-area">
          <!-- 2026 Dynamic KPIs -->
          <div class="grid-4 fade-up" style="margin-bottom: 48px;">
            <div class="kpi-2026" *ngFor="let s of stats()" [style.background]="s.color">
              <p class="label">{{ s.label }}</p>
              <p class="val">{{ s.value }}</p>
              <div style="position:absolute; bottom:-10px; right:-10px; opacity:0.1;">
                <svg style="width:100px; height:100px;" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/></svg>
              </div>
            </div>
          </div>

          <!-- Quick Actions Grid -->
          <div style="margin-bottom: 48px;">
            <p class="panel-title" style="margin-bottom: 20px; opacity: 0.5;">Quick Actions</p>
            <div style="display: grid; grid-template-columns: repeat(6, 1fr); gap: 20px;">
              <button (click)="toggleForm()" class="action-card">
                <svg fill="none" stroke="var(--success)" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M12 4v16m8-8H4"/></svg>
                <span class="action-label">New Report</span>
              </button>
              <button class="action-card">
                <svg fill="none" stroke="var(--primary)" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
                <span class="action-label">REX Search</span>
              </button>
              <button class="action-card">
                <svg fill="none" stroke="var(--primary)" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"/></svg>
                <span class="action-label">T24 Card</span>
              </button>
              <button class="action-card">
                <svg fill="none" stroke="var(--primary)" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"/></svg>
                <span class="action-label">Stats</span>
              </button>
              <button class="action-card">
                <svg fill="none" stroke="var(--primary)" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 6l3 1m0 0l-3 9a5.002 5.002 0 006.001 0M6 7l3 9M6 7l6-2m6 2l3-1m-3 1l-3 9a5.002 5.002 0 006.001 0M18 7l3 9m-3-9l-6-2m0-2v2m0 16V5m0 16H9m3 0h3"/></svg>
                <span class="action-label">Zakat</span>
              </button>
              <button class="action-card">
                <svg fill="none" stroke="var(--primary)" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
                <span class="action-label">Financing</span>
              </button>
            </div>
          </div>

          <!-- Create Form Overlay -->
          <div *ngIf="showForm()" class="form-overlay">
            <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:32px;">
              <h3 style="font-size:24px; font-weight:900; color:var(--primary); letter-spacing:-0.04em;">⚠️ Submit Production Issue</h3>
              <div class="badge" style="background:rgba(16,185,129,0.1); color:var(--cta-green);">New Record</div>
            </div>
            
            <form (ngSubmit)="submit()">
              <div class="form-grid">
                <div>
                  <label class="page-sub" style="font-size:11px; font-weight:900; display:block; margin-bottom:10px; text-transform:uppercase; letter-spacing:0.1em;">Category</label>
                  <select [(ngModel)]="form.typeId" name="typeId" class="fi" style="width:100%;" required>
                    <option [value]="0" disabled>Select Incident Type</option>
                    <option *ngFor="let t of availableTypes()" [value]="t.id">{{ t.name }}</option>
                  </select>
                </div>
                <div>
                  <label class="page-sub" style="font-size:11px; font-weight:900; display:block; margin-bottom:10px; text-transform:uppercase; letter-spacing:0.1em;">Technical Domain</label>
                  <select [(ngModel)]="form.domaineId" name="domaineId" class="fi" style="width:100%;" required>
                    <option [value]="0" disabled>Select Domain</option>
                    <option *ngFor="let d of availableDomaines()" [value]="d.id">{{ d.name }}</option>
                  </select>
                </div>
                <div style="grid-column: span 2;">
                  <label class="page-sub" style="font-size:11px; font-weight:900; display:block; margin-bottom:10px; text-transform:uppercase; letter-spacing:0.1em;">Detailed Description</label>
                  <textarea [(ngModel)]="form.description" name="desc" class="fi" style="width:100%; min-height:140px; resize:none;" placeholder="Technical logs or error messages..." required></textarea>
                </div>
                <div style="grid-column: span 2;">
                  <label class="page-sub" style="font-size:11px; font-weight:900; display:block; margin-bottom:10px; text-transform:uppercase; letter-spacing:0.1em;">Supporting Evidence (Max 2MB)</label>
                  <div style="display:flex; gap:16px; align-items:center;">
                    <button type="button" class="btn btn-ghost" (click)="fileInput.click()" style="width:100%; border:2px dashed var(--border-strong); background:rgba(0,0,0,0.01); border-radius:14px;">
                      <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" style="width:20px; height:20px;"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"/></svg>
                      {{ fileName() || 'Click to Upload Document' }}
                    </button>
                    <input #fileInput type="file" (change)="onFileSelected($event)" id="fileReport" class="file-input-hidden">
                    <button *ngIf="fileName()" type="button" (click)="clearFile($event)" class="btn" style="background:#fee2e2; color:#b91c1c; padding:12px;">✕</button>
                  </div>
                </div>
              </div>

              <div style="display:flex; gap:16px; margin-top:40px;">
                <button type="submit" class="btn btn-primary" [disabled]="submitting()" style="flex:2;">
                   {{ submitting() ? 'Processing...' : 'Submit Official Report' }}
                </button>
                <button type="button" (click)="showForm.set(false)" class="btn btn-ghost" style="flex:1;">Discard</button>
              </div>
            </form>
          </div>

          <!-- Activity History Table -->
          <div class="actions-bar">
            <h2 style="font-size:28px; font-weight:900; color:var(--primary); letter-spacing:-0.05em;">Activity Feed</h2>
            <div class="filter-row">
              <input type="text" [(ngModel)]="search" class="fi" placeholder="Reference search..." style="width:240px;">
              <select [(ngModel)]="statusFilter" class="fi" style="width:180px;">
                <option value="">All Transactions</option>
                <option value="OUVERT">Ouvert</option>
                <option value="EN_COURS">En Cours</option>
                <option value="RESOLU">Résolu</option>
                <option value="CLOTURE">Clôturé</option>
              </select>
            </div>
          </div>

          <div class="card" style="box-shadow: var(--shadow-lg);">
            <table class="tbl">
              <thead>
                <tr>
                  <th>Trans. Reference</th>
                  <th>Incident Type</th>
                  <th>Category</th>
                  <th>System Status</th>
                  <th>Assigned To</th>
                  <th>Timestamp</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let i of filtered()" (click)="sel=i" class="inc-row" [class.active-row]="sel?.id === i.id">
                  <td><span class="ref-badge">{{ i.reference }}</span></td>
                  <td style="font-weight:700;">{{ i.type }}</td>
                  <td><span style="font-size:12px; font-weight:600; color:var(--txt-muted);">{{ i.domaine }}</span></td>
                  <td><span [class]="'badge badge-' + i.status.toLowerCase().replace('_', '-')">{{ i.status }}</span></td>
                  <td style="color:var(--txt-muted); font-weight:500;">{{ i.handledByUsername || 'Unassigned' }}</td>
                  <td style="color:var(--txt-dim); font-size:12px;">{{ i.createdAt | date:'MMM d, HH:mm' }}</td>
                </tr>
              </tbody>
            </table>
            <div *ngIf="filtered().length === 0" class="empty-state">
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0a2 2 0 01-2 2H6a2 2 0 01-2-2m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-4m-8 0H4"/></svg>
              <p>No operational records found.</p>
            </div>
          </div>
        </div>

        <!-- Investigation Sidebar -->
        <div *ngIf="sel" class="side-panel-2026">
          <div style="padding: 32px; border-bottom:1px solid var(--border-light); display:flex; align-items:center; justify-content:space-between; background:rgba(0,74,153,0.03);">
            <div>
              <p class="page-sub" style="font-size:10px; font-weight:900; letter-spacing:0.15em;">Investigation Hub</p>
              <h2 style="font-size:22px; font-weight:900; color:var(--primary); letter-spacing:-0.4px;">{{ sel.reference }}</h2>
            </div>
            <button (click)="sel=null" class="btn btn-ghost" style="padding:12px; border-radius:12px; width:44px; height:44px;">✕</button>
          </div>
          <div style="flex:1; display:flex; flex-direction:column; padding:32px; overflow-y:auto;">
             <div class="card" style="margin-bottom:32px; padding:24px; background:white; position:relative; border-left:4px solid var(--secondary);">
                <p style="font-size:10px; font-weight:900; color:var(--txt-muted); text-transform:uppercase; letter-spacing:0.1em; margin-bottom:12px;">Incident Narrative</p>
                <p style="font-size:14px; color:var(--primary); line-height:1.7; font-weight:500;">{{ sel.description }}</p>
                <div *ngIf="sel.attachment" style="margin-top:20px; padding-top:20px; border-top:1px solid var(--border-light);">
                   <button (click)="viewAttachment(sel.attachment)" class="btn btn-ghost" style="width:100%; font-size:12px;">Explore Attachments</button>
                </div>
             </div>
             <app-incident-conversation [incidentId]="sel.id" [currentUser]="auth().username"></app-incident-conversation>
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
export class DashboardAgenceComponent implements OnInit {
  incidents = signal<IncidentResponseDTO[]>([]);
  availableTypes = signal<IncidentTypeDTO[]>([]);
  availableDomaines = signal<DomaineDTO[]>([]);
  showForm = signal(false);
  submitting = signal(false);
  toast = signal(''); toastType = signal<'success' | 'error'>('success');
  search = ''; statusFilter = '';
  fileName = signal('');
  activeAttachment = signal<string | null>(null);

  priorities = Object.values(IncidentPriority);
  form: IncidentCreateDTO = { typeId: 0, domaineId: 0, description: '', priorite: IncidentPriority.MOYENNE };

  navItems: NavItem[] = [{ label: 'My Incidents', icon: ICONS.incidents, route: '/agence/dashboard' }];
  sel: IncidentResponseDTO | null = null;
  auth = () => this.authSvc.currentUser()!;

  constructor(private svc: IncidentService, private authSvc: AuthService, private sanSvc: DomSanitizer) { }
  ngOnInit() { this.load(); this.fetchOptions(); }
  
  load() { this.svc.getMyIncidents().subscribe({ next: d => this.incidents.set(d) }); }
  
  fetchOptions() {
    this.svc.getTypes().subscribe(t => this.availableTypes.set(t));
    this.svc.getDomaines().subscribe(d => this.availableDomaines.set(d));
  }

  toggleForm() { this.showForm.set(!this.showForm()); }

  filtered() {
    return this.incidents().filter(i =>
      (!this.search || i.reference.toLowerCase().includes(this.search.toLowerCase()) || i.description.toLowerCase().includes(this.search.toLowerCase())) &&
      (!this.statusFilter || i.status === this.statusFilter)
    );
  }

  stats() {
    const all = this.incidents();
    return [
      { label: 'Total Volume', value: all.length, color: 'linear-gradient(135deg, var(--secondary) 0%, #004d4d 100%)' },
      { label: 'Active Reports', value: all.filter(i => i.status === 'OUVERT').length, color: 'linear-gradient(135deg, var(--warning) 0%, #b45309 100%)' },
      { label: 'In Correction', value: all.filter(i => i.status === 'EN_COURS').length, color: 'linear-gradient(135deg, var(--primary) 0%, var(--secondary) 100%)' },
      { label: 'Ops Resolved', value: all.filter(i => ['RESOLU', 'CLOTURE'].includes(i.status)).length, color: 'linear-gradient(135deg, #10B981 0%, #065f46 100%)' },
    ];
  }

  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) { this.notify('File too large (max 2MB)', 'error'); event.target.value = ''; return; }
      this.fileName.set(file.name);
      const reader = new FileReader();
      reader.onload = () => { this.form.attachment = reader.result as string; };
      reader.readAsDataURL(file);
    }
  }

  clearFile(event: Event) {
    event.stopPropagation(); this.fileName.set(''); this.form.attachment = undefined;
    const input = document.getElementById('fileReport') as HTMLInputElement;
    if (input) input.value = '';
  }

  submit() {
    if (!this.form.description.trim() || !this.form.typeId || !this.form.domaineId) {
      this.notify('Please fill in all required fields.', 'error');
      return;
    }
    this.submitting.set(true);
    this.svc.createIncident(this.form).subscribe({
      next: () => { 
        this.submitting.set(false); this.showForm.set(false); 
        this.form = { typeId: 0, domaineId: 0, description: '', priorite: IncidentPriority.MOYENNE };
        this.fileName.set(''); this.load(); 
        this.notify('Incident submitted successfully!', 'success'); 
      },
      error: () => { this.submitting.set(false); this.notify('Failed to submit incident.', 'error'); }
    });
  }

  isImage(b64: string): boolean { return b64.startsWith('data:image/'); }
  viewAttachment(b64: string) {
    if (this.isImage(b64)) { this.activeAttachment.set(b64); }
    else { const win = window.open(); win?.document.write(`<iframe src="${b64}" frameborder="0" style="width:100%; height:100%;" allowfullscreen title="Attachment"></iframe>`); }
  }
  sanitize(url: string) { return this.sanSvc.bypassSecurityTrustResourceUrl(url); }

  notify(msg: string, type: 'success' | 'error') {
    this.toast.set(msg); this.toastType.set(type);
    setTimeout(() => this.toast.set(''), 4000);
  }
}
