import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IncidentService } from '../../services/incident.service';
import { AdminService, UtilisateurDTO, RoleDTO, AgenceDTO, UtilisateurCreateDTO, AgenceCreateDTO, RoleCreateDTO } from '../../services/admin.service';
import { SidebarComponent, NavItem } from '../shared/sidebar.component';
import { IncidentResponseDTO } from '../../models/incident.model';

@Component({
  selector: 'app-dashboard-admin',
  standalone: true,
  imports: [CommonModule, FormsModule, SidebarComponent],
  styles: [`
    .page-header { padding: 28px 32px 20px; display:flex; align-items:flex-end; justify-content:space-between; }
    .page-title   { font-size: 22px; font-weight: 800; letter-spacing:-0.5px; }
    .page-sub     { font-size: 13px; color: #64748b; margin-top:3px; }
    .body { padding: 0 32px 32px; display:flex; flex-direction:column; gap: 20px; }
    .body-cols { display: grid; grid-template-columns: 1fr 300px; gap: 20px; }
    .left { min-width:0; display:flex; flex-direction:column; gap:20px; }
    .right { display:flex; flex-direction:column; gap:16px; }

    .panel-header { padding:14px 20px; border-bottom:1px solid rgba(255,255,255,0.05); display:flex; align-items:center; justify-content:space-between; }
    .panel-title { font-size:13px; font-weight:700; color:#f1f5f9; }
    .ref-cell { font-family:'JetBrains Mono',monospace; font-size:11px; color:#818cf8; font-weight:700; }
    .fi { background:rgba(255,255,255,0.04); border:1px solid rgba(255,255,255,0.07); border-radius:8px; color:#f1f5f9; padding:7px 11px; font-size:12px; font-family:'Inter',sans-serif; outline:none; transition:border-color 0.2s; width:100%; box-sizing:border-box; }
    .fi:focus { border-color:#6366f1; }
    .fi::placeholder { color:#334155; }
    select.fi option { background:#0d1424; }

    .tabs { display:flex; gap:4px; margin-bottom: 20px; padding: 0 32px; border-bottom:1px solid rgba(255,255,255,0.06); }
    .tab-btn { background:transparent; border:none; border-bottom:2px solid transparent; color:#64748b; font-size:13px; font-weight:600; padding:10px 18px; cursor:pointer; font-family:'Inter',sans-serif; transition:all 0.2s; margin-bottom:-1px; }
    .tab-btn:hover { color:#f1f5f9; }
    .tab-btn.active { color:#818cf8; border-bottom-color:#818cf8; }

    .btn-action { padding: 5px 12px; font-size: 11px; font-weight: 600; border-radius: 6px; border: none; cursor: pointer; color: white; background: rgba(255,255,255,0.1); transition: all 0.2s; }
    .btn-action:hover { background: rgba(255,255,255,0.2); }
    .btn-danger { background: rgba(244,63,94,0.1) !important; color:#fda4af !important; border:1px solid rgba(244,63,94,0.2) !important; }
    .btn-danger:hover { background: rgba(244,63,94,0.25) !important; }
    .btn-primary { background: linear-gradient(135deg,#6366f1,#8b5cf6); border:none; color:white; padding:8px 16px; border-radius:8px; font-size:12px; font-weight:600; cursor:pointer; width:100%; }

    .form-grid { display:grid; grid-template-columns:1fr 1fr; gap:12px; padding:16px; background:rgba(0,0,0,0.2); border-radius:10px; margin:16px; }
    .form-grid label { font-size:11px; color:#64748b; font-weight:600; margin-bottom:4px; display:block; text-transform:uppercase; letter-spacing:0.5px; }
    .form-span2 { grid-column: 1 / -1; }

    .close-btn { padding: 5px 12px; font-size: 11px; font-weight: 700; border-radius: 7px; border: none; cursor: pointer; font-family: 'Inter', sans-serif; transition: all 0.2s; }
    .close-btn-ready { background: linear-gradient(135deg,#6366f1,#8b5cf6); color:white; }
    .close-btn-blocked { background:rgba(244,63,94,0.1); color:#fda4af; border:1px solid rgba(244,63,94,0.2); cursor:not-allowed; }
    .close-btn-loading { background:rgba(99,102,241,0.2); color:#a5b4fc; cursor:wait; }
    .side-card { background:#0d1424; border:1px solid rgba(255,255,255,0.07); border-radius:14px; overflow:hidden; }
    .side-body { padding:18px; }
    .mttr-number { font-size:52px; font-weight:900; letter-spacing:-3px; line-height:1; }
    .mttr-unit { font-size:14px; color:#475569; }
    .policy-card { background:rgba(244,63,94,0.06); border:1px solid rgba(244,63,94,0.2); border-radius:14px; padding:16px; }
    .rex-missing { display:flex; align-items:center; gap:5px; color:#f43f5e; font-size:11px; font-weight:700; }
    .rex-ok { display:flex; align-items:center; gap:5px; color:#34d399; font-size:11px; font-weight:700; }
    .section-title { font-size:12px; font-weight:700; color:#94a3b8; text-transform:uppercase; letter-spacing:0.8px; padding: 16px 20px 8px; }
  `],
  template: `
    <div *ngIf="toast()" [class]="'toast '+(toastType()==='success'?'toast-success':'toast-error')">{{ toast() }}</div>

    <div class="app-shell">
      <app-sidebar [navItems]="navItems"></app-sidebar>
      <div class="page-main">

        <div class="page-header">
          <div>
            <h1 class="page-title">Admin DSI Dashboard</h1>
            <p class="page-sub">Manage system incidents, user accounts, agencies and access roles</p>
          </div>
          <button (click)="loadAll()" class="btn btn-ghost" style="font-size:12px;">↻ Refresh</button>
        </div>

        <div class="tabs">
          <button class="tab-btn" [class.active]="tab()==='incidents'" (click)="tab.set('incidents')">📋 Tickets</button>
          <button class="tab-btn" [class.active]="tab()==='support'" (click)="tab.set('support')">🧑‍💻 Support Accounts</button>
          <button class="tab-btn" [class.active]="tab()==='agenceacc'" (click)="tab.set('agenceacc')">🏦 Agency Accounts</button>
          <button class="tab-btn" [class.active]="tab()==='agencies'" (click)="tab.set('agencies')">🏢 Agencies</button>
          <button class="tab-btn" [class.active]="tab()==='roles'" (click)="tab.set('roles')">🛡️ Roles</button>
        </div>

        <!-- ===================== TAB: INCIDENTS ===================== -->
        <div *ngIf="tab()==='incidents'" class="body body-cols" style="display:grid;">
          <div class="left">
            <div class="card">
              <div class="panel-header"><div><div class="panel-title">🔒 Pending Closure</div></div><span class="badge badge-resolu">{{ closurePending().length }} Pending</span></div>
              <div style="overflow:auto;max-height:270px;">
                <table class="tbl">
                  <thead><tr><th>Reference</th><th>Type</th><th>Priority</th><th>Handler</th><th>REX</th><th>Action</th></tr></thead>
                  <tbody>
                    <tr *ngFor="let i of closurePending()">
                      <td><span class="ref-cell">{{ i.reference }}</span></td>
                      <td><span class="badge badge-en-cours" style="font-size:10px;">{{ i.type }}</span></td>
                      <td><span [class]="'badge badge-'+i.priorite.toLowerCase()">{{ i.priorite }}</span></td>
                      <td style="font-size:12px;color:#64748b;">{{ i.handledByUsername || '—' }}</td>
                      <td><div class="rex-ok" *ngIf="i.rex">✓ Documented</div><div class="rex-missing" *ngIf="!i.rex">✕ Missing</div></td>
                      <td>
                        <button [class]="'close-btn '+(closing()===i.id?'close-btn-loading':(i.rex?'close-btn-ready':'close-btn-blocked'))" (click)="close(i)" [disabled]="closing()===i.id">
                          {{ closing()===i.id ? 'Closing…' : (i.rex ? 'Close ✓' : 'Blocked') }}
                        </button>
                      </td>
                    </tr>
                    <tr *ngIf="closurePending().length===0"><td colspan="6" style="text-align:center;padding:36px;color:#334155;">🎉 No incidents pending closure</td></tr>
                  </tbody>
                </table>
              </div>
            </div>
            <div class="card">
              <div class="panel-header"><div class="panel-title">📋 Full Audit Log</div></div>
              <div style="overflow:auto;max-height:270px;">
                <table class="tbl">
                  <thead><tr><th>Reference</th><th>Type</th><th>Priority</th><th>Status</th><th>Reporter</th><th>Created</th></tr></thead>
                  <tbody>
                    <tr *ngFor="let i of incidents()">
                      <td><span class="ref-cell">{{ i.reference }}</span></td>
                      <td><span class="badge badge-en-cours" style="font-size:10px;">{{ i.type }}</span></td>
                      <td><span [class]="'badge badge-'+i.priorite.toLowerCase()">{{ i.priorite }}</span></td>
                      <td><span [class]="'badge badge-'+(i.status==='EN_COURS'?'en-cours':i.status.toLowerCase())">{{ i.status }}</span></td>
                      <td style="font-size:12px;color:#64748b;">{{ i.createdByUsername }}</td>
                      <td style="font-size:11px;color:#475569;">{{ i.createdAt | date:'dd/MM/yy HH:mm' }}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
          <div class="right">
            <div class="side-card"><div class="panel-header"><span class="panel-title">⏱ MTTR</span></div><div class="side-body"><p class="mttr-number text-gradient">{{ mttr() }}</p><p class="mttr-unit">hours average</p></div></div>
            <div class="policy-card"><p style="font-size:12px;font-weight:700;color:#f43f5e;margin-bottom:6px;">Closure Policy</p><p style="font-size:12px;color:#94a3b8;">Incidents <strong style="color:#f1f5f9;">cannot be closed</strong> without a linked <strong style="color:#f1f5f9;">Knowledge Base REX</strong> entry.</p></div>
          </div>
        </div>

        <!-- ===================== TAB: SUPPORT ACCOUNTS ===================== -->
        <div *ngIf="tab()==='support'" class="body">
          <div class="card">
            <div class="panel-header"><div class="panel-title">🧑‍� Support / Prod Accounts</div></div>
            <p class="section-title">{{ editUserId ? 'Editing User' : 'Create New Support Account' }}</p>
            <form (ngSubmit)="saveUser()" class="form-grid">
              <div><label>Username</label><input class="fi" [(ngModel)]="userForm.username" name="su_user" required></div>
              <div><label>Email</label><input type="email" class="fi" [(ngModel)]="userForm.email" name="su_email" required></div>
              <div><label>Password {{ editUserId ? '(blank = keep current)' : '' }}</label><input type="password" class="fi" [(ngModel)]="userForm.password" name="su_pwd" [required]="!editUserId"></div>
              <div>
                <label>Role</label>
                <select class="fi" [(ngModel)]="userForm.roleId" name="su_role">
                  <option [ngValue]="0" disabled>-- Select Role --</option>
                  <option *ngFor="let r of supportRoles()" [ngValue]="r.id">{{ r.label }}</option>
                </select>
              </div>
              <div>
                <label>Agency (assign to)</label>
                <select class="fi" [(ngModel)]="userForm.agenceId" name="su_ag">
                  <option [ngValue]="0" disabled>-- Select Agency --</option>
                  <option *ngFor="let a of agences()" [ngValue]="a.id">{{ a.nom }} ({{ a.code }})</option>
                </select>
              </div>
              <div class="form-span2" style="display:flex;gap:10px;">
                <button type="submit" class="btn-primary">{{ editUserId ? 'Update Account' : 'Create Support Account' }}</button>
                <button *ngIf="editUserId" type="button" class="btn btn-ghost" style="flex:1;" (click)="resetUserForm()">Cancel</button>
              </div>
            </form>
            <p class="section-title">All Support Accounts</p>
            <table class="tbl">
              <thead><tr><th>ID</th><th>Username</th><th>Email</th><th>Role</th><th>Agency</th><th>Actions</th></tr></thead>
              <tbody>
                <tr *ngFor="let u of supportUsers()">
                  <td>{{ u.id }}</td><td>{{ u.username }}</td><td>{{ u.email }}</td>
                  <td><span class="badge badge-resolu" style="font-size:10px;">{{ u.roleLabel }}</span></td>
                  <td>{{ u.agenceCode }}</td>
                  <td style="display:flex;gap:6px;">
                    <button class="btn-action" (click)="editUser(u, 'support')">Edit</button>
                    <button class="btn-action btn-danger" (click)="deleteUser(u.id)">Delete</button>
                  </td>
                </tr>
                <tr *ngIf="supportUsers().length===0"><td colspan="6" style="text-align:center;padding:24px;color:#334155;">No support accounts yet</td></tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- ===================== TAB: AGENCY ACCOUNTS ===================== -->
        <div *ngIf="tab()==='agenceacc'" class="body">
          <div class="card">
            <div class="panel-header"><div class="panel-title">🏦 Agency User Accounts</div></div>
            <p class="section-title">{{ editUserId ? 'Editing Agency User' : 'Create New Agency Account' }}</p>
            <form (ngSubmit)="saveUser()" class="form-grid">
              <div><label>Username</label><input class="fi" [(ngModel)]="userForm.username" name="au_user" required></div>
              <div><label>Email</label><input type="email" class="fi" [(ngModel)]="userForm.email" name="au_email" required></div>
              <div><label>Password {{ editUserId ? '(blank = keep current)' : '' }}</label><input type="password" class="fi" [(ngModel)]="userForm.password" name="au_pwd" [required]="!editUserId"></div>
              <div>
                <label>Agency (the user belongs to)</label>
                <select class="fi" [(ngModel)]="userForm.agenceId" name="au_ag">
                  <option [ngValue]="0" disabled>-- Select Agency --</option>
                  <option *ngFor="let a of agences()" [ngValue]="a.id">{{ a.nom }} ({{ a.code }})</option>
                </select>
              </div>
              <div class="form-span2" style="display:flex;gap:10px;">
                <button type="submit" class="btn-primary">{{ editUserId ? 'Update Account' : 'Create Agency Account' }}</button>
                <button *ngIf="editUserId" type="button" class="btn btn-ghost" style="flex:1;" (click)="resetUserForm()">Cancel</button>
              </div>
            </form>
            <p class="section-title">All Agency Accounts</p>
            <table class="tbl">
              <thead><tr><th>ID</th><th>Username</th><th>Email</th><th>Agency</th><th>Actions</th></tr></thead>
              <tbody>
                <tr *ngFor="let u of agenceUsers()">
                  <td>{{ u.id }}</td><td>{{ u.username }}</td><td>{{ u.email }}</td>
                  <td>{{ u.agenceCode }}</td>
                  <td style="display:flex;gap:6px;">
                    <button class="btn-action" (click)="editUser(u, 'agenceacc')">Edit</button>
                    <button class="btn-action btn-danger" (click)="deleteUser(u.id)">Delete</button>
                  </td>
                </tr>
                <tr *ngIf="agenceUsers().length===0"><td colspan="5" style="text-align:center;padding:24px;color:#334155;">No agency accounts yet</td></tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- ===================== TAB: AGENCIES (Branches) ===================== -->
        <div *ngIf="tab()==='agencies'" class="body">
          <div class="card">
            <div class="panel-header"><div class="panel-title">🏢 Manage Bank Branches / Agencies</div></div>
            <p class="section-title">{{ editAgencyId ? 'Editing Agency' : 'Register New Agency' }}</p>
            <form (ngSubmit)="saveAgency()" class="form-grid">
               <div><label>Agency Code</label><input class="fi" [(ngModel)]="agencyForm.code" name="a_code" required placeholder="AGC-001"></div>
               <div><label>Name (Nom)</label><input class="fi" [(ngModel)]="agencyForm.nom" name="a_name" required placeholder="Agence Alger Centre"></div>
               <div><label>City (Ville)</label><input class="fi" [(ngModel)]="agencyForm.ville" name="a_ville" required placeholder="Alger"></div>
               <div class="form-span2" style="display:flex;gap:10px;">
                 <button type="submit" class="btn-primary">{{ editAgencyId ? 'Update Agency' : 'Register Agency' }}</button>
                 <button *ngIf="editAgencyId" type="button" class="btn btn-ghost" style="flex:1;" (click)="resetAgencyForm()">Cancel</button>
               </div>
            </form>
            <p class="section-title">All Registered Agencies</p>
            <table class="tbl">
              <thead><tr><th>ID</th><th>Code</th><th>Name</th><th>City</th><th>Actions</th></tr></thead>
              <tbody>
                <tr *ngFor="let a of agences()">
                  <td>{{ a.id }}</td><td><span class="ref-cell">{{ a.code }}</span></td><td>{{ a.nom }}</td><td>{{ a.ville }}</td>
                  <td style="display:flex;gap:6px;">
                    <button class="btn-action" (click)="editAgency(a)">Edit</button>
                    <button class="btn-action btn-danger" (click)="deleteAgency(a.id)">Delete</button>
                  </td>
                </tr>
                <tr *ngIf="agences().length===0"><td colspan="5" style="text-align:center;padding:24px;color:#334155;">No agencies registered yet</td></tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- ===================== TAB: ROLES ===================== -->
        <div *ngIf="tab()==='roles'" class="body">
          <div class="card">
            <div class="panel-header"><div class="panel-title">🛡️ Manage Access Roles</div></div>
            <p class="section-title">{{ editRoleId ? 'Editing Role' : 'Create New Role' }}</p>
            <form (ngSubmit)="saveRole()" class="form-grid">
               <div class="form-span2"><label>Role Label (system will prefix ROLE_ automatically)</label><input class="fi" [(ngModel)]="roleForm.label" name="r_lab" required placeholder="SUPPORT_PROD"></div>
               <div class="form-span2" style="display:flex;gap:10px;">
                 <button type="submit" class="btn-primary">{{ editRoleId ? 'Update Role' : 'Create Role' }}</button>
                 <button *ngIf="editRoleId" type="button" class="btn btn-ghost" style="flex:1;" (click)="resetRoleForm()">Cancel</button>
               </div>
            </form>
            <p class="section-title">All Roles</p>
            <table class="tbl">
              <thead><tr><th>ID</th><th>System Label</th><th>Actions</th></tr></thead>
              <tbody>
                <tr *ngFor="let r of roles()">
                  <td>{{ r.id }}</td>
                  <td><span class="badge badge-en-cours">{{ r.label }}</span></td>
                  <td style="display:flex;gap:6px;">
                    <button class="btn-action" (click)="editRole(r)">Edit</button>
                    <button class="btn-action btn-danger" (click)="deleteRole(r.id)">Delete</button>
                  </td>
                </tr>
                <tr *ngIf="roles().length===0"><td colspan="3" style="text-align:center;padding:24px;color:#334155;">No roles yet</td></tr>
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  `
})
export class DashboardAdminComponent implements OnInit {
  tab = signal<'incidents' | 'support' | 'agenceacc' | 'agencies' | 'roles'>('incidents');

  incidents = signal<IncidentResponseDTO[]>([]);
  users = signal<UtilisateurDTO[]>([]);
  agences = signal<AgenceDTO[]>([]);
  roles = signal<RoleDTO[]>([]);

  toast = signal(''); toastType = signal<'success' | 'error'>('success');
  closing = signal<number | null>(null);
  mttr = signal(0);

  // Current context for user form (which tab triggered the edit)
  private userTabContext: 'support' | 'agenceacc' = 'support';

  // The AGENCE_SIEGE role id is auto-detected
  private agenceSiegeRoleId = signal<number>(0);

  // Forms
  editUserId = 0;
  userForm: UtilisateurCreateDTO = { username: '', email: '', password: '', roleId: 0, agenceId: 0 };
  editAgencyId = 0; agencyForm: AgenceCreateDTO = { code: '', nom: '', ville: '' };
  editRoleId = 0; roleForm: RoleCreateDTO = { label: '' };

  navItems: NavItem[] = [
    { label: 'Admin Dashboard', icon: `<svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.75" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"/></svg>`, route: '/admin/dashboard' }
  ];

  constructor(private svc: IncidentService, private adminSvc: AdminService) { }
  ngOnInit() { this.loadAll(); }

  loadAll() {
    this.svc.getAllIncidents().subscribe({ next: d => this.incidents.set(d) });
    this.svc.getMTTR().subscribe({ next: d => this.mttr.set(parseFloat(d.averageMTTR_Hours.toFixed(2))) });
    this.adminSvc.getUtilisateurs().subscribe({ next: d => this.users.set(d) });
    this.adminSvc.getAgences().subscribe({ next: d => this.agences.set(d) });
    this.adminSvc.getRoles().subscribe({
      next: d => {
        this.roles.set(d);
        // auto-detect AGENCE_SIEGE role id
        const ag = d.find(r => r.label.includes('AGENCE_SIEGE'));
        if (ag) this.agenceSiegeRoleId.set(ag.id);
      }
    });
  }

  // Filtered user lists
  supportUsers() { return this.users().filter(u => u.roleLabel.includes('ADMIN_DSI') || u.roleLabel.includes('SUPPORT_PROD')); }
  agenceUsers() { return this.users().filter(u => u.roleLabel.includes('AGENCE_SIEGE')); }

  // Roles shown in the Support form (exclude AGENCE_SIEGE)
  supportRoles() { return this.roles().filter(r => !r.label.includes('AGENCE_SIEGE')); }

  // -- INCIDENTS --
  closurePending() { return this.incidents().filter(i => i.status === 'RESOLU'); }
  close(i: IncidentResponseDTO) {
    if (!i.rex) { this.notify(`❌ REX documentation missing for ${i.reference}`, 'error'); return; }
    this.closing.set(i.id);
    this.svc.closeIncident(i.id).subscribe({
      next: () => { this.closing.set(null); this.loadAll(); this.notify(`✅ Incident ${i.reference} closed.`, 'success'); },
      error: e => { this.closing.set(null); this.notify(e.error?.message || 'Failed to close.', 'error'); }
    });
  }

  // -- USERS --
  resetUserForm() { this.editUserId = 0; this.userForm = { username: '', email: '', password: '', roleId: 0, agenceId: 0 }; }

  editUser(u: UtilisateurDTO, tabCtx: 'support' | 'agenceacc') {
    this.userTabContext = tabCtx;
    this.editUserId = u.id;
    const r = this.roles().find(x => x.label === u.roleLabel);
    const a = this.agences().find(x => x.code === u.agenceCode);
    this.userForm = { username: u.username, email: u.email, password: '', roleId: r ? r.id : 0, agenceId: a ? a.id : 0 };
  }

  errMsg(e: any): string {
    return e?.error?.error || e?.error?.message || e?.message || 'Unknown error';
  }

  saveUser() {
    const payload = { ...this.userForm };
    if (this.tab() === 'agenceacc') {
      const agRole = this.roles().find(r => r.label.includes('AGENCE_SIEGE'));
      if (!agRole) { this.notify('AGENCE_SIEGE role not found. Create it in the Roles tab first.', 'error'); return; }
      payload.roleId = agRole.id;
    }
    if (!payload.agenceId) { this.notify('Please select an agency', 'error'); return; }
    if (this.tab() === 'support' && !payload.roleId) { this.notify('Please select a role', 'error'); return; }
    if (!this.editUserId && (!payload.password || !payload.password.trim())) { this.notify('Password is required for a new account', 'error'); return; }

    const obs = this.editUserId
      ? this.adminSvc.updateUtilisateur(this.editUserId, payload)
      : this.adminSvc.createUtilisateur(payload);
    obs.subscribe({
      next: () => { this.notify('✅ Account saved successfully', 'success'); this.resetUserForm(); this.loadAll(); },
      error: e => this.notify('❌ ' + this.errMsg(e), 'error')
    });
  }

  deleteUser(id: number) {
    this.adminSvc.deleteUtilisateur(id).subscribe({
      next: () => { this.notify('Account deleted', 'success'); this.loadAll(); },
      error: e => this.notify('❌ ' + this.errMsg(e), 'error')
    });
  }

  // -- AGENCIES --
  resetAgencyForm() { this.editAgencyId = 0; this.agencyForm = { code: '', nom: '', ville: '' }; }
  editAgency(a: AgenceDTO) { this.editAgencyId = a.id; this.agencyForm = { code: a.code, nom: a.nom, ville: a.ville }; }
  saveAgency() {
    const obs = this.editAgencyId
      ? this.adminSvc.updateAgence(this.editAgencyId, this.agencyForm)
      : this.adminSvc.createAgence(this.agencyForm);
    obs.subscribe({
      next: () => { this.notify('✅ Agency saved', 'success'); this.resetAgencyForm(); this.loadAll(); },
      error: e => this.notify('❌ ' + this.errMsg(e), 'error')
    });
  }
  deleteAgency(id: number) {
    this.adminSvc.deleteAgence(id).subscribe({
      next: () => { this.notify('Agency deleted', 'success'); this.loadAll(); },
      error: e => this.notify('❌ ' + this.errMsg(e), 'error')
    });
  }

  // -- ROLES --
  resetRoleForm() { this.editRoleId = 0; this.roleForm = { label: '' }; }
  editRole(r: RoleDTO) { this.editRoleId = r.id; this.roleForm = { label: r.label }; }
  saveRole() {
    const obs = this.editRoleId
      ? this.adminSvc.updateRole(this.editRoleId, this.roleForm)
      : this.adminSvc.createRole(this.roleForm);
    obs.subscribe({
      next: () => { this.notify('✅ Role saved', 'success'); this.resetRoleForm(); this.loadAll(); },
      error: e => this.notify('❌ ' + this.errMsg(e), 'error')
    });
  }
  deleteRole(id: number) {
    this.adminSvc.deleteRole(id).subscribe({
      next: () => { this.notify('Role deleted', 'success'); this.loadAll(); },
      error: e => this.notify('❌ ' + this.errMsg(e), 'error')
    });
  }

  notify(msg: string, type: 'success' | 'error') {
    this.toast.set(msg); this.toastType.set(type);
    setTimeout(() => this.toast.set(''), 6000);
  }
}
