import { CommonModule } from '@angular/common';
import { Component, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { forkJoin } from 'rxjs';
import { IncidentService } from '../../services/incident.service';
import { AdminService, UtilisateurDTO } from '../../services/admin.service';
import { NavigationService } from '../../services/navigation.service';
import { IncidentAssignmentDTO, IncidentResponseDTO } from '../../models/incident.model';

@Component({
  selector: 'app-affectations-page',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './affectations-page.component.html',
  styleUrl: './affectations-page.component.scss'
})
export class AffectationsPageComponent implements OnInit {
  assignments = signal<IncidentAssignmentDTO[]>([]);
  unassignedIncidents = signal<IncidentResponseDTO[]>([]);
  users = signal<UtilisateurDTO[]>([]);
  loading = signal(true);
  toast = signal('');
  toastType = signal<'success' | 'error'>('success');
  assignmentByIncident: Record<number, number | null> = {};
  reassignByIncident: Record<number, number | null> = {};

  constructor(
    private incidentService: IncidentService,
    private adminService: AdminService,
    public nav: NavigationService
  ) { }

  ngOnInit(): void {
    this.loadAll();
  }

  loadAll(): void {
    this.loading.set(true);
    if (this.nav.isAdmin()) {
      forkJoin({
        assignments: this.incidentService.getAssignments(),
        incidents: this.incidentService.getAllIncidents(),
        users: this.adminService.getUtilisateurs()
      }).subscribe({
        next: ({ assignments, incidents, users }) => {
          this.assignments.set(assignments);
          this.unassignedIncidents.set(incidents.filter(i => !i.handledByUsername && i.status !== 'CLOTURE'));
          this.users.set(users);
          this.loading.set(false);
        },
        error: () => { this.loading.set(false); this.notify('Erreur de chargement', 'error'); }
      });
    } else {
      this.incidentService.getAssignments().subscribe({
        next: data => { this.assignments.set(data); this.loading.set(false); },
        error: () => { this.loading.set(false); this.notify('Erreur de chargement', 'error'); }
      });
    }
  }

  getAssignableUsers(incident: IncidentResponseDTO): UtilisateurDTO[] {
    return this.users().filter(u =>
      u.roleLabel === 'ADMIN_DSI' ||
      (u.roleLabel === 'SUPPORT_PROD' && u.domaineName === incident.domaine)
    );
  }

  getAssignableUsersForDomain(domaine: string): UtilisateurDTO[] {
    return this.users().filter(u =>
      u.roleLabel === 'ADMIN_DSI' ||
      (u.roleLabel === 'SUPPORT_PROD' && u.domaineName === domaine)
    );
  }

  assign(i: IncidentResponseDTO): void {
    const userId = this.assignmentByIncident[i.id];
    if (!userId) { this.notify('Sélectionnez un technicien', 'error'); return; }
    this.adminService.assignIncident(i.id, userId).subscribe({
      next: () => { this.notify('Ticket affecté', 'success'); this.loadAll(); },
      error: e => this.notify(this.extractError(e), 'error')
    });
  }

  reassign(a: IncidentAssignmentDTO): void {
    const userId = this.reassignByIncident[a.id];
    if (!userId) { this.notify('Sélectionnez un technicien', 'error'); return; }
    this.adminService.assignIncident(a.id, userId).subscribe({
      next: () => { this.notify('Ticket réaffecté', 'success'); this.loadAll(); },
      error: e => this.notify(this.extractError(e), 'error')
    });
  }

  unassign(a: IncidentAssignmentDTO): void {
    this.adminService.unassignIncident(a.id).subscribe({
      next: () => { this.notify('Affectation retirée', 'success'); this.loadAll(); },
      error: e => this.notify(this.extractError(e), 'error')
    });
  }

  notify(msg: string, type: 'success' | 'error'): void {
    this.toast.set(msg);
    this.toastType.set(type);
    setTimeout(() => this.toast.set(''), 4000);
  }

  extractError(e: unknown): string {
    const err = e as { error?: string | { error?: string; message?: string }; message?: string };
    if (typeof err?.error === 'string') return err.error;
    if (err?.error && typeof err.error === 'object') return err.error.error || err.error.message || 'Erreur';
    return err?.message || 'Erreur';
  }
}
