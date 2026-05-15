import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminService, UtilisateurDTO, RoleDTO, UtilisateurCreateDTO } from '../../services/admin.service';

@Component({
  selector: 'app-hr',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="card">
      <div class="panel-header"><div class="panel-title">Ressources Humaines</div></div>
      <form (ngSubmit)="saveUser()" style="display:flex; gap:12px; padding:16px;">
         <input class="fi" [(ngModel)]="userForm.username" name="h_user" placeholder="Username" required>
         <input class="fi" [(ngModel)]="userForm.email" name="h_email" placeholder="Email" required>
         <input class="fi" [(ngModel)]="userForm.password" name="h_pass" type="password" placeholder="Password">
         <select class="fi" [(ngModel)]="userForm.roleId" name="h_role" required>
           <option [ngValue]="0" disabled>Select role</option>
           <option *ngFor="let r of roles()" [ngValue]="r.id">{{ r.label }}</option>
         </select>
         <button class="btn btn-primary" type="submit">Create / Update User</button>
      </form>

      <div style="padding:16px;">
        <table class="tbl">
          <thead><tr><th>Username</th><th>Email</th><th>Role</th><th>Operations</th></tr></thead>
          <tbody>
            <tr *ngFor="let u of users()">
              <td>{{ u.username }}</td>
              <td>{{ u.email }}</td>
              <td>{{ u.roleLabel }}</td>
              <td style="display:flex; gap:8px;"><button class="action-btn" (click)="editUser(u)">Edit</button><button class="action-btn danger" (click)="deleteUser(u.id)">Delete</button></td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `
})
export class HrComponent implements OnInit {
  users = signal<UtilisateurDTO[]>([]);
  roles = signal<RoleDTO[]>([]);

  editUserId = 0; userForm: UtilisateurCreateDTO = { username: '', email: '', password: '', roleId: 0, agenceId: 0 };

  constructor(private adminSvc: AdminService) {}
  ngOnInit() { this.load(); }

  load() { this.adminSvc.getUtilisateurs().subscribe(d => this.users.set(d)); this.adminSvc.getRoles().subscribe(d => this.roles.set(d)); }

  saveUser() {
    const obs = this.editUserId ? this.adminSvc.updateUtilisateur(this.editUserId, this.userForm) : this.adminSvc.createUtilisateur(this.userForm);
    obs.subscribe({ next: () => { this.resetForm(); this.load(); }, error: e => alert(e.error?.message || e.message) });
  }

  editUser(u: UtilisateurDTO) { this.editUserId = u.id; const r = this.roles().find(x => x.label === u.roleLabel); this.userForm = { username: u.username, email: u.email, password: '', roleId: r ? r.id : 0, agenceId: 0 }; }
  resetForm() { this.editUserId = 0; this.userForm = { username: '', email: '', password: '', roleId: 0, agenceId: 0 }; }
  deleteUser(id: number) { if(confirm('Delete user?')) this.adminSvc.deleteUtilisateur(id).subscribe(() => this.load()); }
}
