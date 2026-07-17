import { CommonModule } from '@angular/common';
import { Component, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { forkJoin } from 'rxjs';
import {
  AdminService,
  AgenceDTO,
  DomaineDTO,
  RoleDTO,
  UtilisateurCreateDTO,
  UtilisateurDTO
} from '../../services/admin.service';

@Component({
  selector: 'app-utilisateurs-page',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './utilisateurs-page.component.html',
  styleUrl: './utilisateurs-page.component.scss'
})
export class UtilisateursPageComponent implements OnInit {
  users = signal<UtilisateurDTO[]>([]);
  roles = signal<RoleDTO[]>([]);
  agences = signal<AgenceDTO[]>([]);
  domaines = signal<DomaineDTO[]>([]);
  editId = 0;
  form: UtilisateurCreateDTO = { username: '', email: '', password: '', roleId: 0, agenceId: 0 };
  toast = signal('');
  toastType = signal<'success' | 'error'>('success');

  constructor(private admin: AdminService) { }

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    forkJoin({
      users: this.admin.getUtilisateurs(),
      roles: this.admin.getRoles(),
      agences: this.admin.getAgences(),
      domaines: this.admin.getDomaines()
    }).subscribe({
      next: ({ users, roles, agences, domaines }) => {
        this.users.set(users);
        this.roles.set(roles);
        this.agences.set(agences);
        this.domaines.set(domaines);
      }
    });
  }

  save(): void {
    const obs = this.editId
      ? this.admin.updateUtilisateur(this.editId, this.form)
      : this.admin.createUtilisateur(this.form);
    obs.subscribe({
      next: () => { this.notify('Utilisateur enregistré', 'success'); this.reset(); this.load(); },
      error: () => this.notify('Erreur', 'error')
    });
  }

  edit(u: UtilisateurDTO): void {
    this.editId = u.id;
    const r = this.roles().find(x => x.label === u.roleLabel);
    const a = this.agences().find(x => x.code === u.agenceCode);
    const d = this.domaines().find(x => x.name === u.domaineName);
    this.form = { username: u.username, email: u.email, password: '', roleId: r?.id ?? 0, agenceId: a?.id ?? 0, domaineId: d?.id };
  }

  remove(id: number): void {
    if (!confirm('Supprimer cet utilisateur ?')) return;
    this.admin.deleteUtilisateur(id).subscribe(() => { this.notify('Supprimé', 'success'); this.load(); });
  }

  reset(): void {
    this.editId = 0;
    this.form = { username: '', email: '', password: '', roleId: 0, agenceId: 0 };
  }

  notify(msg: string, type: 'success' | 'error'): void {
    this.toast.set(msg);
    this.toastType.set(type);
    setTimeout(() => this.toast.set(''), 4000);
  }
}
