import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { IncidentService } from '../../services/incident.service';
import { AdminService, UtilisateurDTO, RoleDTO, AgenceDTO, DomaineDTO, IncidentTypeDTO, PrivilegeDTO, UtilisateurCreateDTO, AgenceCreateDTO, RoleCreateDTO } from '../../services/admin.service';
import { SidebarComponent, NavItem } from '../shared/sidebar.component';
import { IncidentResponseDTO } from '../../models/incident.model';

@Component({
  selector: 'app-dashboard-admin',
  standalone: true,
  imports: [CommonModule, FormsModule, SidebarComponent],
  styles: [`
    .tab-nav { display: flex; gap: 32px; padding: 0 48px; border-bottom: 2px solid var(--border-light); background: white; }
    .tab-item { 
      padding: 24px 0; font-size: 14px; font-weight: 800; color: var(--txt-muted); cursor: pointer; position: relative; transition: all 0.3s;
      text-transform: uppercase; letter-spacing: 0.1em;
    }
    .tab-item:hover { color: var(--primary); }
    .tab-item.active { color: var(--primary); }
    .tab-item.active::after { 
      content: ''; position: absolute; bottom: -2px; left: 0; right: 0; height: 4px; background: var(--secondary); border-radius: 4px 4px 0 0;
    }

    .sync-btn {
      display: flex; align-items: center; gap: 8px; padding: 10px 24px; border-radius: 12px;
      background: var(--accent-light); color: var(--secondary); border: 1.5px solid var(--primary);
      font-size: 13px; font-weight: 800; cursor: pointer; transition: all 0.3s;
    }
    .sync-btn:hover { background: var(--primary); color: white; transform: translateY(-2px); }

    .graph-bar-container { height: 10px; background: var(--bg-sub); border-radius: 5px; overflow: hidden; }
    .graph-bar-fill { height: 100%; background: linear-gradient(90deg, var(--primary), var(--secondary)); border-radius: 5px; transition: width 1s var(--ease); }

    .action-btn { 
      padding: 6px 14px; font-size: 11px; font-weight: 800; border-radius: 8px; 
      border: 1.5px solid var(--border-light); background: white; color: var(--primary);
      cursor: pointer; transition: all 0.25s var(--ease); text-transform: uppercase; letter-spacing: 0.5px;
    }
    .action-btn:hover { background: var(--bg-sub); border-color: var(--secondary); transform: translateY(-1px); }
    .action-btn.danger { color: var(--error); border-color: #fee2e2; }
    .action-btn.danger:hover { background: #fee2e2; border-color: var(--error); }

    .privilege-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 12px; padding: 24px; background: var(--bg-sub); border-radius: 16px; margin-top: 16px; }
    .priv-check { 
      display: flex; align-items: center; gap: 12px; font-size: 12px; font-weight: 700; color: var(--txt-main); 
      cursor: pointer; padding: 12px; border-radius: 12px; background: white; border: 1px solid var(--border-light);
      transition: all 0.2s var(--ease);
    }
    .priv-check:hover { transform: translateY(-2px); border-color: var(--secondary); box-shadow: var(--shadow-sm); }
    .priv-check input { width: 18px; height: 18px; accent-color: var(--primary); }
  `],
  template: `
    <div *ngIf="toast()" [class]="'toast '+(toastType()==='success'?'toast-success':'toast-error')">
      <svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" [attr.d]="toastType()==='success'?'M5 13l4 4L19 7':'M6 18L18 6M6 6l12 12'"/></svg>
      {{ toast() }}
    </div>
 
    <div *ngIf="activeAttachment()" class="modal-overlay" (click)="activeAttachment.set(null)">
       <div class="modal-content" (click)="$event.stopPropagation()">
          <img *ngIf="isImage(activeAttachment()!)" [src]="activeAttachment()" />
          <iframe *ngIf="!isImage(activeAttachment()!)" [src]="sanitize(activeAttachment()!)" style="width:80vw; height:80vh; border:none;"></iframe>
       </div>
    </div>
 
    <div class="app-shell">
      <app-sidebar [navItems]="navItems"></app-sidebar>
      <div class="page-main">
 
        <div class="page-header" style="background: white; padding: 48px 48px 24px;">
          <div style="display:flex; justify-content:space-between; align-items:flex-end;">
            <div>
              <p style="text-transform:uppercase; letter-spacing:0.3em; font-size:10px; font-weight:900; color:var(--txt-muted); margin-bottom:12px;">Participative Governance</p>
              <h1 style="font-size:48px; font-weight:900; color:var(--primary); letter-spacing:-2.5px; margin-bottom:0;">Executive Control Center</h1>
            </div>
            <button (click)="loadAll()" class="sync-btn" style="border-color: var(--secondary); color: var(--secondary); background: transparent;">
               <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" style="width:16px;height:16px;"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/></svg>
               Sync Data Repository
            </button>
          </div>
        </div>
 
        <div class="tab-nav">
          <div class="tab-item" [class.active]="tab()==='incidents'" (click)="tab.set('incidents')">Executive Dashboard</div>
          <div class="tab-item" [class.active]="tab()==='users'" (click)="tab.set('users')">Identity Engine</div>
          <div class="tab-item" [class.active]="tab()==='domains'" (click)="tab.set('domains')">Domains</div>
          <div class="tab-item" [class.active]="tab()==='types'" (click)="tab.set('types')">Classifiers</div>
          <div class="tab-item" [class.active]="tab()==='roles'" (click)="tab.set('roles')">RBAC</div>
          <div class="tab-item" [class.active]="tab()==='agencies'" (click)="tab.set('agencies')">Branches</div>
        </div>
 
        <!-- TAB: MONITOR -->
         <div *ngIf="tab()==='incidents'" class="body">
           <!-- 2026 PERFORMANCE EVALUATION MATRIX -->
           <div class="card fade-up" style="margin-bottom:24px; padding:32px; background:white; position:relative; overflow:hidden;">
              <div class="page-sub" style="margin-bottom:16px;">Team Evaluation Matrix • 2026 Sovereign Edition</div>
              <div style="display:grid; grid-template-columns: 1.5fr 1fr; gap:40px;">
                 <!-- PERFORMANCE BY AGENT -->
                 <div>
                    <div style="font-weight:800; font-size:18px; color:var(--primary); margin-bottom:24px; display:flex; align-items:center; gap:12px;">
                       <svg style="width:20px; height:20px; color:var(--secondary);" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"/></svg>
                       Specialist Productivity Index
                    </div>
                    <div style="display:flex; flex-direction:column; gap:20px;">
                       <div *ngFor="let u of users() | slice:0:5">
                          <div style="display:flex; justify-content:space-between; margin-bottom:8px; font-size:13px;">
                             <span style="font-weight:700; color:var(--txt-main);">{{ u.username }}</span>
                             <span style="color:var(--secondary); font-weight:900;">{{ getIncidentCount(u.username) }} Tickets</span>
                          </div>
                          <div class="graph-bar-container">
                             <div class="graph-bar-fill" [style.width.%]="getBarWidth(u.username)"></div>
                          </div>
                       </div>
                    </div>
                 </div>

                 <!-- GLOBAL METRICS -->
                 <div style="display:flex; flex-direction:column; gap:24px;">
                    <div class="card" style="padding:40px; background: linear-gradient(135deg, var(--primary) 0%, #5a1821 100%); color:white; display:flex; flex-direction:column; justify-content:center; align-items:center; position:relative; overflow:hidden; box-shadow: 0 30px 60px -12px rgba(138, 36, 50, 0.45); border-radius: 24px;">
                       <div style="position:absolute; top:0; right:0; padding:12px;">
                          <button (click)="toggleMttrUnit()" class="btn" style="font-size:9px; background:rgba(255,255,255,0.1); border:1px solid rgba(255,255,255,0.2); color:white; border-radius:100px; padding:4px 10px; cursor:pointer;">
                             {{ mttrUnit()==='h' ? 'VIEW IN MIN' : 'VIEW IN HRS' }}
                          </button>
                       </div>
                       <p style="font-size:10px; font-weight:900; letter-spacing:0.2em; opacity:0.7; margin-bottom:16px; text-transform:uppercase;">Resolution Velocity Index</p>
                       <div style="display:flex; align-items:baseline; gap:8px;">
                          <span style="font-size:72px; font-weight:900; letter-spacing:-4px; line-height:1;">{{ displayMttr() }}</span>
                          <span style="font-size:14px; font-weight:800; opacity:0.6; text-transform:uppercase;">{{ mttrUnit()==='h' ? 'Hrs' : 'Min' }}</span>
                       </div>
                       <div style="margin-top:24px; padding:8px 16px; background:rgba(255,255,255,0.1); border-radius:30px; font-size:12px; font-weight:700;">
                          ↑ 12% System Efficiency Gain
                       </div>
                       <div style="position:absolute; bottom:-20px; left:-20px; opacity:0.05;">
                          <svg style="width:160px; height:160px;" fill="currentColor" viewBox="0 0 24 24"><path d="M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67z"/></svg>
                       </div>
                    </div>
                    
                    <div class="card glass shadow-sm" style="padding:24px; border-radius:var(--radius-md);">
                       <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:16px;">
                          <span class="page-sub" style="font-size:10px;">System Health</span>
                          <span style="display:flex; align-items:center; gap:4px; font-size:10px; font-weight:800; color:var(--success);">
                             <div class="live-dot dot-live"></div> ACTIVE
                          </span>
                       </div>
                       <div style="display:flex; flex-direction:column; gap:12px;">
                          <div>
                             <div style="display:flex; justify-content:space-between; font-size:11px; margin-bottom:4px;">
                                <span style="font-weight:700;">Infrastructure Load</span>
                                <span style="color:var(--primary);">24%</span>
                             </div>
                             <div style="height:4px; background:var(--border-light); border-radius:2px; overflow:hidden;">
                                <div style="height:100%; width:24%; background:var(--primary);"></div>
                             </div>
                          </div>
                          <div>
                             <div style="display:flex; justify-content:space-between; font-size:11px; margin-bottom:4px;">
                                <span style="font-weight:700;">API Performance</span>
                                <span style="color:var(--success);">99.2%</span>
                             </div>
                             <div style="height:4px; background:var(--border-light); border-radius:2px; overflow:hidden;">
                                <div style="height:100%; width:99%; background:var(--success);"></div>
                             </div>
                          </div>
                       </div>
                    </div>
                 </div>
              </div>
           </div>

           <!-- RECENT ACTIVITY FEED -->
           <div class="card fade-up anim-delay-1" style="margin-bottom:24px; padding:32px;">
              <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:24px;">
                 <h3 style="font-size:18px; font-weight:900; color:var(--primary);">Operational Activity Feed</h3>
                 <span class="badge" style="background:var(--border-light); color:var(--primary); font-size:9px;">Last 24 Hours</span>
              </div>
              <div style="display:grid; grid-template-columns: repeat(3, 1fr); gap:20px;">
                 <div *ngFor="let i of incidents() | slice:-3" class="card shadow-sm" style="padding:16px; border:none; background:var(--bg-sub);">
                    <div style="display:flex; align-items:center; gap:12px; margin-bottom:12px;">
                       <div class="avatar" style="width:32px; height:32px; background:var(--primary); font-size:10px;">{{ i.createdByUsername.substring(0,1) }}</div>
                       <div style="line-height:1.2;">
                          <p style="font-size:12px; font-weight:800; color:var(--txt-main);">{{ i.createdByUsername }}</p>
                          <p style="font-size:10px; color:var(--txt-muted);">{{ i.createdAt | date:'HH:mm' }}</p>
                       </div>
                    </div>
                    <p style="font-size:12px; color:var(--txt-main); font-weight:500; display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow:hidden;">
                       New {{ i.type }} reported in {{ i.domaine }}
                    </p>
                    <div style="margin-top:12px; display:flex; justify-content:space-between; align-items:center;">
                       <span class="ref-badge" style="font-size:9px;">{{ i.reference }}</span>
                       <span [class]="'badge badge-'+i.status.toLowerCase()" style="font-size:8px; padding:4px 8px;">{{ i.status }}</span>
                    </div>
                 </div>
              </div>
           </div>

           <!-- MASTER REGISTRY -->
           <div class="card fade-up anim-delay-1" style="box-shadow: var(--shadow-lg);">
              <div class="panel-header"><div class="panel-title">Master Oversight Registry</div></div>
              <div style="overflow:auto; max-height:540px;">
                <table class="tbl">
                  <thead>
                    <tr>
                      <th>Trans. Ref</th>
                      <th>Class</th>
                      <th>Domain</th>
                      <th>Priority</th>
                      <th>REX Status</th>
                      <th>Ops</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr *ngFor="let i of incidents()" (click)="selIdx = i" [class.active-row]="selIdx?.id === i.id" style="cursor:pointer;">
                      <td><span class="ref-badge">{{ i.reference }}</span></td>
                      <td style="font-weight:700;">{{ i.type }}</td>
                      <td><span style="font-size:12px; font-weight:600; color:var(--txt-muted);">{{ i.domaine }}</span></td>
                      <td><span [class]="'badge badge-'+i.priorite.toLowerCase()">{{ i.priorite }}</span></td>
                      <td>
                         <div *ngIf="i.rex" style="display:flex; align-items:center; gap:8px; color:var(--cta);">
                            <div style="width:6px; height:6px; border-radius:50%; background:currentColor;"></div>
                            <span style="font-size:10px; font-weight:900; text-transform:uppercase;">Certified</span>
                         </div>
                         <div *ngIf="!i.rex" style="display:flex; align-items:center; gap:8px; color:var(--error);">
                            <div style="width:6px; height:6px; border-radius:50%; background:currentColor;"></div>
                            <span style="font-size:10px; font-weight:900; text-transform:uppercase;">Missing</span>
                         </div>
                      </td>
                      <td>
                         <button *ngIf="i.status==='RESOLU'" (click)="close(i); $event.stopPropagation()" 
                                 [disabled]="!i.rex"
                                 class="btn btn-primary"
                                 style="padding: 4px 12px; font-size:11px; border-radius:8px;">
                           Finalize
                         </button>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
           </div>

           <!-- Audit View -->
           <div *ngIf="selIdx" class="card fade-up" style="margin-top:32px; border-top:4px solid var(--secondary);">
              <div class="panel-header"><div class="panel-title">Analytical Context: {{ selIdx.reference }}</div></div>
              <div style="padding:40px; display:grid; grid-template-columns:1fr 1fr; gap:40px;">
                 <div>
                    <p class="page-sub" style="font-size:10px; margin-bottom:12px;">Incident Extract</p>
                    <p style="font-size:15px; color:var(--primary); line-height:1.7; background:var(--bg-sub); padding:24px; border-radius:18px; border:1px solid var(--border-light); font-weight:500;">{{ selIdx.description }}</p>
                 </div>
                 <div *ngIf="selIdx.rex">
                    <p class="page-sub" style="font-size:10px; margin-bottom:12px;">Root Cause Solution</p>
                    <div style="background:#fffbeb; padding:24px; border-radius:18px; border:1px solid #fde68a;">
                       <p style="font-size:12px; font-weight:900; color:#92400e; margin-bottom:8px; font-family:'JetBrains Mono';">{{ selIdx.rex.errorCodeT24 }}</p>
                       <p style="font-size:14px; color:#78350f; line-height:1.6; margin-bottom:20px; font-weight:500;">{{ selIdx.rex.solutionText }}</p>
                       <button *ngIf="selIdx.rex.attachment" (click)="viewAttachment(selIdx.rex.attachment)" class="btn btn-ghost" style="width:100%; border-color:#fde68a; background:white; font-size:12px;">Explore Artifacts</button>
                    </div>
                 </div>
              </div>
           </div>
        </div>
 
        <!-- TAB: USERS -->
        <div *ngIf="tab()==='users'" class="body">
           <div class="card" style="box-shadow: var(--shadow-lg);">
             <div class="panel-header"><div class="panel-title">Identity Management Engine</div></div>
             <form (ngSubmit)="saveUser()" class="padding:32px; display:grid; grid-template-columns: repeat(3, 1fr); gap:20px; padding:32px; background:rgba(0,45,87,0.01); border-bottom:1px solid var(--border-light);">
               <div><label class="page-sub" style="font-size:10px; font-weight:900; text-transform:uppercase; margin-bottom:8px; display:block;">Username Identifier</label><input class="fi" [(ngModel)]="userForm.username" name="u_user" required></div>
               <div><label class="page-sub" style="font-size:10px; font-weight:900; text-transform:uppercase; margin-bottom:8px; display:block;">Corporate Email</label><input type="email" class="fi" [(ngModel)]="userForm.email" name="u_email" required></div>
               <div><label class="page-sub" style="font-size:10px; font-weight:900; text-transform:uppercase; margin-bottom:8px; display:block;">Passkey {{ editUserId ? '(blank=preserve)' : '' }}</label><input type="password" class="fi" [(ngModel)]="userForm.password" name="u_pass"></div>
               <div>
                  <label class="page-sub" style="font-size:10px; font-weight:900; text-transform:uppercase; margin-bottom:8px; display:block;">System Privilege Role</label>
                  <select class="fi" [(ngModel)]="userForm.roleId" name="u_role" required>
                    <option [ngValue]="0" disabled>Select Access Level</option>
                    <option *ngFor="let r of roles()" [ngValue]="r.id">{{ r.label }}</option>
                  </select>
               </div>
               <div>
                  <label class="page-sub" style="font-size:10px; font-weight:900; text-transform:uppercase; margin-bottom:8px; display:block;">Operational Branch</label>
                  <select class="fi" [(ngModel)]="userForm.agenceId" name="u_ag" required>
                    <option [ngValue]="0" disabled>Select Branch</option>
                    <option *ngFor="let a of agences()" [ngValue]="a.id">{{ a.nom }} ({{ a.code }})</option>
                  </select>
               </div>
               <div>
                  <label class="page-sub" style="font-size:10px; font-weight:900; text-transform:uppercase; margin-bottom:8px; display:block;">Technical Specialization</label>
                  <select class="fi" [(ngModel)]="userForm.domaineId" name="u_dom">
                    <option [ngValue]="undefined">None / Cross-Domain</option>
                    <option *ngFor="let d of domaines()" [ngValue]="d.id">{{ d.name }}</option>
                  </select>
               </div>
               <div style="grid-column: span 3; display:flex; gap:16px; margin-top:16px;">
                  <button type="submit" class="btn btn-primary" style="flex:2;">{{ editUserId ? 'Commit Updates' : 'Provision New Account' }}</button>
                  <button *ngIf="editUserId" type="button" class="btn btn-ghost" style="flex:1;" (click)="resetUserForm()">Cancel</button>
               </div>
             </form>
 
             <div style="overflow:auto; max-height:480px;">
               <table class="tbl">
                 <thead><tr><th>Identity</th><th>Access Level</th><th>Domain</th><th>Center</th><th>Operations</th></tr></thead>
                 <tbody>
                   <tr *ngFor="let u of users()">
                     <td><div style="font-weight:900; font-size:15px;">{{ u.username }}</div><div style="font-size:12px; color:var(--txt-dim);">{{ u.email }}</div></td>
                     <td><span class="badge badge-ouvert">{{ u.roleLabel }}</span></td>
                     <td><span style="font-size:12px; color:var(--txt-muted); font-weight:700;">{{ u.domaineName || 'Global' }}</span></td>
                     <td><span class="ref-badge">{{ u.agenceCode }}</span></td>
                     <td style="display:flex; gap:12px;"><button class="action-btn" (click)="editUser(u)">Refine</button><button class="action-btn danger" (click)="deleteUser(u.id)">Purge</button></td>
                   </tr>
                 </tbody>
               </table>
             </div>
           </div>
        </div>
 
        <!-- OTHER TABS -->
        <div *ngIf="tab()==='domains'" class="body">
           <div class="card" style="box-shadow: var(--shadow-lg);">
             <div class="panel-header"><div class="panel-title">System Technical Domains</div></div>
             <form (ngSubmit)="saveDomaine()" style="padding:32px; display:flex; gap:16px;">
               <input class="fi" [(ngModel)]="domForm.name" name="d_name" required placeholder="e.g. INFRASTRUCTURE" style="flex:1;">
               <button type="submit" class="btn btn-primary" style="width:auto; padding:0 32px;">Add Domain</button>
             </form>
             <table class="tbl">
               <thead><tr><th>ID</th><th>Vertical Name</th><th>Operations</th></tr></thead>
               <tbody>
                 <tr *ngFor="let d of domaines()">
                   <td><span class="ref-badge">{{ d.id }}</span></td>
                   <td style="font-weight:700;">{{ d.name }}</td>
                   <td><button class="action-btn danger" (click)="deleteDomaine(d.id)">Purge</button></td>
                 </tr>
               </tbody>
             </table>
           </div>
        </div>

        <div *ngIf="tab()==='types'" class="body">
           <div class="card" style="box-shadow: var(--shadow-lg);">
             <div class="panel-header"><div class="panel-title">Operational Classifications</div></div>
             <form (ngSubmit)="saveType()" style="padding:32px; display:flex; gap:16px;">
               <input class="fi" [(ngModel)]="typeForm.name" name="t_name" required placeholder="e.g. COB ERROR" style="flex:1;">
               <button type="submit" class="btn btn-primary" style="width:auto; padding:0 32px;">Register Class</button>
             </form>
             <table class="tbl">
               <thead><tr><th>ID</th><th>Class Name</th><th>Operations</th></tr></thead>
               <tbody>
                 <tr *ngFor="let t of types()">
                   <td><span class="ref-badge">{{ t.id }}</span></td>
                   <td style="font-weight:700;">{{ t.name }}</td>
                   <td><button class="action-btn danger" (click)="deleteType(t.id)">Purge</button></td>
                 </tr>
               </tbody>
             </table>
           </div>
        </div>

        <div *ngIf="tab()==='roles'" class="body">
           <div class="card" style="box-shadow: var(--shadow-lg);">
             <div class="panel-header"><div class="panel-title">RBAC Architecture</div></div>
             <form (ngSubmit)="saveRole()" style="padding:32px; border-bottom:1px solid var(--border-light);">
               <div style="display:flex; gap:16px; margin-bottom:24px;">
                 <input class="fi" [(ngModel)]="roleForm.label" name="r_lab" required placeholder="Role Identifier" style="flex:1;">
                 <button type="submit" class="btn btn-primary" style="width:auto; padding:0 32px;">{{ editRoleId ? 'Update Role' : 'Deploy Role' }}</button>
               </div>
               <div class="privilege-grid">
                  <label *ngFor="let p of privileges()" class="priv-check">
                     <input type="checkbox" [checked]="isRoleHasPriv(p.id)" (change)="togglePriv(p.id)">
                     {{ p.name }}
                  </label>
               </div>
             </form>
             <table class="tbl">
               <thead><tr><th>Role</th><th>Privilege Matrix</th><th>Operations</th></tr></thead>
               <tbody>
                 <tr *ngFor="let r of roles()">
                   <td><span class="badge badge-ouvert">{{ r.label }}</span></td>
                   <td>
                      <div style="display:flex; flex-wrap:wrap; gap:6px;">
                        <span *ngFor="let p of r.privileges" class="ref-badge" style="font-size:9px;">{{ p }}</span>
                      </div>
                   </td>
                   <td style="display:flex; gap:12px; align-items:center;">
                     <button class="action-btn" (click)="editRole(r)">Refine</button>
                     <button class="action-btn danger" (click)="deleteRole(r.id)">Purge</button>
                     <select class="fi" [(ngModel)]="assignUserId" style="margin-left:8px;">
                        <option [ngValue]="0">Affecter à...</option>
                        <option *ngFor="let u of users()" [ngValue]="u.id">{{ u.username }} ({{ u.email }})</option>
                     </select>
                     <button class="action-btn" (click)="assignRole(r.id)">Affecter</button>
                   </td>
                 </tr>
               </tbody>
             </table>
           </div>
        </div>

        <div *ngIf="tab()==='agencies'" class="body">
           <div class="card" style="box-shadow: var(--shadow-lg);">
             <div class="panel-header"><div class="panel-title">Branch Registry</div></div>
             <form (ngSubmit)="saveAgency()" style="padding:32px; display:grid; grid-template-columns: repeat(3, 1fr); gap:16px; background:rgba(0,0,0,0.01);">
               <input class="fi" [(ngModel)]="agencyForm.code" name="a_c" required placeholder="Code">
               <input class="fi" [(ngModel)]="agencyForm.nom" name="a_n" required placeholder="Name">
               <input class="fi" [(ngModel)]="agencyForm.ville" name="a_v" required placeholder="City">
               <button type="submit" class="btn btn-primary" style="grid-column: span 3;">Register Center</button>
             </form>
             <table class="tbl">
               <thead><tr><th>Center Code</th><th>Location</th><th>Operations</th></tr></thead>
               <tbody>
                 <tr *ngFor="let a of agences()">
                   <td><span class="ref-badge">{{ a.code }}</span></td>
                   <td><div style="font-weight:700;">{{ a.nom }}</div><div style="font-size:12px; color:var(--txt-muted);">{{ a.ville }}</div></td>
                   <td style="display:flex; gap:12px;"><button class="action-btn" (click)="editAgency(a)">Refine</button><button class="action-btn danger" (click)="deleteAgency(a.id)">Purge</button></td>
                 </tr>
               </tbody>
             </table>
           </div>
        </div>

      </div>
    </div>
  `
})
export class DashboardAdminComponent implements OnInit {
  tab = signal<'incidents' | 'users' | 'domains' | 'types' | 'roles' | 'agencies'>('incidents');

  incidents = signal<IncidentResponseDTO[]>([]);
  users = signal<UtilisateurDTO[]>([]);
  agences = signal<AgenceDTO[]>([]);
  roles = signal<RoleDTO[]>([]);
  domaines = signal<DomaineDTO[]>([]);
  types = signal<IncidentTypeDTO[]>([]);
  privileges = signal<PrivilegeDTO[]>([]);

  toast = signal(''); toastType = signal<'success' | 'error'>('success');
  closing = signal<number | null>(null);
  mttr = signal(0);
  mttrUnit = signal<'h' | 'm'>('h');
  selIdx: IncidentResponseDTO | null = null;
  activeAttachment = signal<string | null>(null);

  // Forms
  editUserId = 0; userForm: UtilisateurCreateDTO = { username: '', email: '', password: '', roleId: 0, agenceId: 0 };
  editAgencyId = 0; agencyForm: AgenceCreateDTO = { code: '', nom: '', ville: '' };
  editRoleId = 0; roleForm: RoleCreateDTO = { label: '', privilegeIds: [] };
  domForm: DomaineDTO = { id: 0, name: '' };
  typeForm: IncidentTypeDTO = { id: 0, name: '' };

  navItems: NavItem[] = [
    { label: 'Control Center', icon: `<svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.75" d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4"/></svg>`, route: '/admin/dashboard' }
  ];

  constructor(private svc: IncidentService, private adminSvc: AdminService, private sanitizer: DomSanitizer) { }
  ngOnInit() { this.loadAll(); }

  loadAll() {
    this.svc.getAllIncidents().subscribe(d => this.incidents.set(d));
    this.svc.getMTTR().subscribe(d => this.mttr.set(parseFloat(d.averageMTTR_Hours.toFixed(2))));
    this.adminSvc.getUtilisateurs().subscribe(d => this.users.set(d));
    this.adminSvc.getAgences().subscribe(d => this.agences.set(d));
    this.adminSvc.getRoles().subscribe(d => this.roles.set(d));
    this.adminSvc.getDomaines().subscribe(d => this.domaines.set(d));
    this.adminSvc.getTypes().subscribe(d => this.types.set(d));
    this.adminSvc.getPrivileges().subscribe(d => this.privileges.set(d));
  }

  notify(msg: string, type: 'success' | 'error') { this.toast.set(msg); this.toastType.set(type); setTimeout(() => this.toast.set(''), 4000); }

  // -- INCIDENTS --
  closurePending() { return this.incidents().filter(i => i.status === 'RESOLU'); }
  close(i: IncidentResponseDTO) {
    this.closing.set(i.id);
    this.svc.closeIncident(i.id).subscribe({
      next: () => { this.closing.set(null); this.loadAll(); this.notify('Incident closed', 'success'); },
      error: e => { this.closing.set(null); this.notify(e.error?.message || 'Error closing', 'error'); }
    });
  }

  // -- USERS --
  resetUserForm() { this.editUserId = 0; this.userForm = { username: '', email: '', password: '', roleId: 0, agenceId: 0 }; }
  editUser(u: UtilisateurDTO) {
    this.editUserId = u.id;
    const r = this.roles().find(x => x.label === u.roleLabel);
    const a = this.agences().find(x => x.code === u.agenceCode);
    const d = this.domaines().find(x => x.name === u.domaineName);
    this.userForm = { username: u.username, email: u.email, password: '', roleId: r ? r.id : 0, agenceId: a ? a.id : 0, domaineId: d?.id };
  }
  saveUser() {
    const obs = this.editUserId ? this.adminSvc.updateUtilisateur(this.editUserId, this.userForm) : this.adminSvc.createUtilisateur(this.userForm);
    obs.subscribe({ next: () => { this.notify('Account saved', 'success'); this.resetUserForm(); this.loadAll(); }, error: e => this.notify('Err: ' + (e.error?.message || e.message), 'error') });
  }
  deleteUser(id: number) { if(confirm('Delete user?')) this.adminSvc.deleteUtilisateur(id).subscribe(() => this.loadAll()); }

  // -- DOMAINS --
  saveDomaine() { this.adminSvc.createDomaine(this.domForm).subscribe(() => { this.domForm.name = ''; this.loadAll(); this.notify('Domain added', 'success'); }); }
  deleteDomaine(id: number) { this.adminSvc.deleteDomaine(id).subscribe(() => this.loadAll()); }

  // -- TYPES --
  saveType() { this.adminSvc.createType(this.typeForm).subscribe(() => { this.typeForm.name = ''; this.loadAll(); this.notify('Type added', 'success'); }); }
  deleteType(id: number) { this.adminSvc.deleteType(id).subscribe(() => this.loadAll()); }

  // -- ROLES & PRIVS --
  resetRoleForm() { this.editRoleId = 0; this.roleForm = { label: '', privilegeIds: [] }; }
  editRole(r: RoleDTO) {
    this.editRoleId = r.id;
    const privIds = this.privileges().filter(p => r.privileges?.includes(p.name)).map(p => p.id);
    this.roleForm = { label: r.label, privilegeIds: privIds };
  }
  assignUserId = 0;
  assignRole(roleId: number) {
    if (!this.assignUserId || this.assignUserId === 0) { this.notify('Sélectionnez un utilisateur', 'error'); return; }
    this.adminSvc.assignRoleToUser(this.assignUserId, roleId).subscribe({ next: () => { this.notify('Rôle affecté', 'success'); this.assignUserId = 0; this.loadAll(); }, error: e => this.notify('Erreur: ' + (e.error?.message || e.message), 'error') });
  }
  togglePriv(id: number) {
    const ids = this.roleForm.privilegeIds!;
    const idx = ids.indexOf(id);
    if (idx > -1) ids.splice(idx, 1); else ids.push(id);
  }
  isRoleHasPriv(id: number) { return this.roleForm.privilegeIds?.includes(id); }
  saveRole() {
    const obs = this.editRoleId ? this.adminSvc.updateRole(this.editRoleId, this.roleForm) : this.adminSvc.createRole(this.roleForm);
    obs.subscribe({ next: () => { this.notify('Role updated', 'success'); this.resetRoleForm(); this.loadAll(); }, error: () => this.notify('Error', 'error') });
  }
  deleteRole(id: number) { this.adminSvc.deleteRole(id).subscribe(() => this.loadAll()); }

  // -- AGENCIES --
  resetAgencyForm() { this.editAgencyId = 0; this.agencyForm = { code: '', nom: '', ville: '' }; }
  editAgency(a: AgenceDTO) { this.editAgencyId = a.id; this.agencyForm = { code: a.code, nom: a.nom, ville: a.ville }; }
  saveAgency() {
     const obs = this.editAgencyId ? this.adminSvc.updateAgence(this.editAgencyId, this.agencyForm) : this.adminSvc.createAgence(this.agencyForm);
     obs.subscribe({ next: () => { this.notify('Agency saved', 'success'); this.resetAgencyForm(); this.loadAll(); } });
  }
  deleteAgency(id: number) { this.adminSvc.deleteAgence(id).subscribe(() => this.loadAll()); }

  isImage(b64: string): boolean { return b64.startsWith('data:image/'); }
  viewAttachment(b64: string) {
    if (this.isImage(b64)) { this.activeAttachment.set(b64); }
    else { const win = window.open(); win?.document.write(`<html><head><title>Attachment</title></head><body style="margin:0"><iframe src="${b64}" frameborder="0" style="width:100%; height:100%;" allowfullscreen></iframe></body></html>`); }
  }

  getIncidentCount(username: string): number {
    return this.incidents().filter(i => i.handledByUsername === username || i.createdByUsername === username).length;
  }

  getBarWidth(username: string): number {
    const count = this.getIncidentCount(username);
    const max = Math.max(...this.users().map(u => this.getIncidentCount(u.username)), 1);
    return (count / max) * 100;
  }

  toggleMttrUnit() {
    this.mttrUnit.set(this.mttrUnit() === 'h' ? 'm' : 'h');
  }

  displayMttr() {
    const val = this.mttr();
    if (this.mttrUnit() === 'h') return val.toFixed(2);
    return Math.round(val * 60);
  }

  sanitize(url: string): SafeResourceUrl { return this.sanitizer.bypassSecurityTrustResourceUrl(url); }
}
