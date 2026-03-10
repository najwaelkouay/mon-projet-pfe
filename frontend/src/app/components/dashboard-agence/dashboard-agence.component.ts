import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IncidentService } from '../../services/incident.service';
import { SidebarComponent, NavItem } from '../shared/sidebar.component';
import { IncidentCreateDTO, IncidentPriority, IncidentResponseDTO, IncidentType } from '../../models/incident.model';

const ICONS = {
  incidents: `<svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.75" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"/></svg>`,
};

@Component({
  selector: 'app-dashboard-agence',
  standalone: true,
  imports: [CommonModule, FormsModule, SidebarComponent],
  styles: [`
    .page-header { padding: 28px 32px 0; margin-bottom: 24px; }
    .page-title { font-size: 22px; font-weight: 800; letter-spacing: -0.5px; }
    .page-sub { font-size: 13px; color: #64748b; margin-top: 3px; }
    .content-area { padding: 0 32px 32px; }
    .form-overlay {
      background: #0d1424; border: 1px solid rgba(99,102,241,0.2);
      border-radius: 16px; padding: 24px; margin-bottom: 24px;
      box-shadow: 0 0 60px rgba(99,102,241,0.06);
      animation: fadeUp 0.3s ease forwards;
    }
    .form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
    .inc-row { cursor: pointer; }
    .ref-badge { font-family: 'JetBrains Mono', monospace; font-size: 11px; color: #818cf8; font-weight: 600; }
    .actions-bar { display: flex; align-items: center; justify-content: space-between; margin-bottom: 16px; }
    .filter-row { display: flex; gap: 10px; }
    .filter-input { background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.07); border-radius: 9px; color: #f1f5f9; padding: 8px 12px; font-size: 12px; font-family: 'Inter', sans-serif; outline: none; transition: border-color 0.2s; }
    .filter-input:focus { border-color: #6366f1; }
    .filter-input::placeholder { color: #334155; }
    select.filter-input option { background: #0d1424; }
    .empty-state { text-align: center; padding: 40px; color: #334155; }
    .empty-state svg { width: 32px; height: 32px; margin: 0 auto 8px; opacity: 0.3; }
  `],
  template: `
    <div *ngIf="toast()" [class]="'toast ' + (toastType()==='success'?'toast-success':'toast-error')">
      <svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" [attr.d]="toastType()==='success'?'M5 13l4 4L19 7':'M6 18L18 6M6 6l12 12'"/></svg>
      {{ toast() }}
    </div>

    <div class="app-shell">
      <app-sidebar [navItems]="navItems"></app-sidebar>

      <div class="page-main">
        <!-- Header -->
        <div class="page-header">
          <div style="display:flex; align-items:center; justify-content:space-between;">
            <div>
              <h1 class="page-title">My Incidents</h1>
              <p class="page-sub">Report and track your T24 production incidents</p>
            </div>
            <button (click)="showForm.set(!showForm())" class="btn btn-primary">
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" style="width:15px;height:15px;">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" [attr.d]="showForm()?'M6 18L18 6M6 6l12 12':'M12 4v16m8-8H4'"/>
              </svg>
              {{ showForm() ? 'Cancel' : 'Report Incident' }}
            </button>
          </div>
        </div>

        <div class="content-area">
          <!-- KPI Row -->
          <div class="grid-4 fade-up" style="margin-bottom: 24px;">
            <div class="kpi" *ngFor="let s of stats()">
              <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;">
                <p class="kpi-label">{{ s.label }}</p>
                <div style="width:8px;height:8px;border-radius:50%;" [style.background]="s.color"></div>
              </div>
              <p class="kpi-value" [style.color]="s.color">{{ s.value }}</p>
            </div>
          </div>

          <!-- Create Form -->
          <div *ngIf="showForm()" class="form-overlay">
            <h3 style="font-size:15px;font-weight:700;color:#f1f5f9;margin-bottom:18px;">⚠️ New Incident Report</h3>
            <form (ngSubmit)="submit()">
              <div class="form-grid" style="margin-bottom:16px;">
                <div>
                  <label class="input-label">Incident Type</label>
                  <select [(ngModel)]="form.type" name="type" class="input">
                    <option *ngFor="let t of types" [value]="t">{{ t }}</option>
                  </select>
                </div>
                <div>
                  <label class="input-label">Priority</label>
                  <select [(ngModel)]="form.priorite" name="priorite" class="input">
                    <option *ngFor="let p of priorities" [value]="p">{{ p }}</option>
                  </select>
                </div>
              </div>
              <div style="margin-bottom:18px;">
                <label class="input-label">Description</label>
                <textarea [(ngModel)]="form.description" name="desc" rows="3" required
                  placeholder="Describe the T24 incident in detail — error message, module affected, steps to reproduce..."
                  class="input" style="resize:none;"></textarea>
              </div>
              <div style="display:flex;gap:10px;justify-content:flex-end;">
                <button type="button" (click)="showForm.set(false)" class="btn btn-ghost">Cancel</button>
                <button type="submit" class="btn btn-primary" [disabled]="submitting()">
                  <svg *ngIf="submitting()" class="spin" fill="none" viewBox="0 0 24 24" style="width:14px;height:14px;"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path></svg>
                  Submit Report
                </button>
              </div>
            </form>
          </div>

          <!-- Table -->
          <div class="card">
            <div style="padding:16px 20px;border-bottom:1px solid rgba(255,255,255,0.05);">
              <div class="actions-bar">
                <p style="font-size:13px;font-weight:600;color:#f1f5f9;">Incident History <span style="color:#334155;font-weight:400;">({{ incidents().length }})</span></p>
                <div class="filter-row">
                  <input type="text" [(ngModel)]="search" class="filter-input" placeholder="🔍 Search..." style="width:180px;" />
                  <select [(ngModel)]="statusFilter" class="filter-input">
                    <option value="">All Statuses</option>
                    <option value="OUVERT">Ouvert</option>
                    <option value="EN_COURS">En Cours</option>
                    <option value="RESOLU">Résolu</option>
                    <option value="CLOTURE">Clôturé</option>
                  </select>
                </div>
              </div>
            </div>

            <div style="overflow-x:auto; max-height:480px; overflow-y:auto;">
              <table class="tbl">
                <thead><tr>
                  <th>Reference</th><th>Type</th><th>Description</th>
                  <th>Priority</th><th>Status</th><th>Handler</th><th>Date</th>
                </tr></thead>
                <tbody>
                  <tr *ngFor="let i of filtered()" class="inc-row">
                    <td><span class="ref-badge">{{ i.reference }}</span></td>
                    <td><span class="badge badge-en-cours" style="font-size:10px;">{{ i.type }}</span></td>
                    <td style="max-width:220px;"><p style="font-size:12px;color:#94a3b8;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;" [title]="i.description">{{ i.description }}</p></td>
                    <td><span [class]="'badge badge-'+i.priorite.toLowerCase()">{{ i.priorite }}</span></td>
                    <td><span [class]="'badge badge-'+(i.status==='EN_COURS'?'en-cours':i.status.toLowerCase())">{{ i.status | titlecase }}</span></td>
                    <td style="font-size:12px;color:#64748b;">{{ i.handledByUsername || '—' }}</td>
                    <td style="font-size:11px;color:#475569;">{{ i.createdAt | date:'dd MMM, HH:mm' }}</td>
                  </tr>
                  <tr *ngIf="filtered().length===0">
                    <td colspan="7"><div class="empty-state">
                      <svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"/></svg>
                      No incidents yet
                    </div></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  `
})
export class DashboardAgenceComponent implements OnInit {
  incidents = signal<IncidentResponseDTO[]>([]);
  showForm = signal(false);
  submitting = signal(false);
  toast = signal(''); toastType = signal<'success' | 'error'>('success');
  search = ''; statusFilter = '';

  types = Object.values(IncidentType);
  priorities = Object.values(IncidentPriority);
  form: IncidentCreateDTO = { type: IncidentType.COB, description: '', priorite: IncidentPriority.MOYENNE };

  navItems: NavItem[] = [{ label: 'My Incidents', icon: ICONS.incidents, route: '/agence/dashboard' }];

  constructor(private svc: IncidentService) { }
  ngOnInit() { this.load(); }
  load() { this.svc.getMyIncidents().subscribe({ next: d => this.incidents.set(d) }); }

  filtered() {
    return this.incidents().filter(i =>
      (!this.search || i.reference.toLowerCase().includes(this.search.toLowerCase()) || i.description.toLowerCase().includes(this.search.toLowerCase())) &&
      (!this.statusFilter || i.status === this.statusFilter)
    );
  }

  stats() {
    const all = this.incidents();
    const colors = ['#818cf8', '#fbbf24', '#06b6d4', '#6ee7b7'];
    return [
      { label: 'Total', value: all.length, color: colors[0] },
      { label: 'Open', value: all.filter(i => i.status === 'OUVERT').length, color: colors[1] },
      { label: 'In Progress', value: all.filter(i => i.status === 'EN_COURS').length, color: colors[2] },
      { label: 'Resolved', value: all.filter(i => ['RESOLU', 'CLOTURE'].includes(i.status)).length, color: colors[3] },
    ];
  }

  submit() {
    if (!this.form.description.trim()) return;
    this.submitting.set(true);
    this.svc.createIncident(this.form).subscribe({
      next: () => { this.submitting.set(false); this.showForm.set(false); this.form.description = ''; this.load(); this.notify('Incident submitted successfully!', 'success'); },
      error: () => { this.submitting.set(false); this.notify('Failed to submit. Please try again.', 'error'); }
    });
  }

  notify(msg: string, type: 'success' | 'error') {
    this.toast.set(msg); this.toastType.set(type);
    setTimeout(() => this.toast.set(''), 4000);
  }
}
