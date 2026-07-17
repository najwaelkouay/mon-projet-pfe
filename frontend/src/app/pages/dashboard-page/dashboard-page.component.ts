import { CommonModule } from '@angular/common';
import { Component, OnInit, signal, computed } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { IncidentService } from '../../services/incident.service';
import { NavigationService } from '../../services/navigation.service';
import { IncidentDashboardDTO, IncidentPriority, IncidentStatus } from '../../models/incident.model';

interface BoardColumn {
  status: IncidentStatus;
  label: string;
  accent: string;
}

@Component({
  selector: 'app-dashboard-page',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './dashboard-page.component.html',
  styleUrl: './dashboard-page.component.scss'
})
export class DashboardPageComponent implements OnInit {
  readonly IncidentPriority = IncidentPriority;
  readonly IncidentStatus = IncidentStatus;
  readonly columns: BoardColumn[] = [
    { status: IncidentStatus.OUVERT, label: 'À faire', accent: '#42526E' },
    { status: IncidentStatus.EN_COURS, label: 'En cours', accent: '#0052CC' },
    { status: IncidentStatus.RESOLU, label: 'Résolu', accent: '#00875A' },
    { status: IncidentStatus.CLOTURE, label: 'Clôturé', accent: '#6B778C' }
  ];

  incidents = signal<IncidentDashboardDTO[]>([]);
  loading = signal(true);
  error = signal('');
  viewMode = signal<'board' | 'list'>('board');
  searchQuery = signal('');
  priorityFilter = signal<IncidentPriority | 'ALL'>('ALL');

  filteredIncidents = computed(() => this.applyFilters(this.incidents()));

  constructor(private incidentService: IncidentService, public nav: NavigationService) { }

  ngOnInit(): void {
    this.incidentService.getDashboardIncidents().subscribe({
      next: data => { this.incidents.set(data); this.loading.set(false); },
      error: () => { this.error.set('Impossible de charger le dashboard.'); this.loading.set(false); }
    });
  }

  incidentsRoute(): string {
    if (this.nav.isAdmin()) return '/admin/incidents';
    if (this.nav.isSupport()) return '/support/incidents';
    return '/agence/incidents';
  }

  countStatus(status: IncidentStatus): number {
    return this.filteredIncidents().filter(i => i.status === status).length;
  }

  columnIncidents(status: IncidentStatus): IncidentDashboardDTO[] {
    return this.filteredIncidents().filter(i => i.status === status);
  }

  setView(mode: 'board' | 'list'): void {
    this.viewMode.set(mode);
  }

  priorityLabel(p: IncidentPriority): string {
    switch (p) {
      case IncidentPriority.CRITIQUE: return 'Critique';
      case IncidentPriority.HAUTE: return 'Haute';
      case IncidentPriority.MOYENNE: return 'Moyenne';
      default: return 'Basse';
    }
  }

  priorityClass(p: IncidentPriority): string {
    return p.toLowerCase();
  }

  statusLabel(status: IncidentStatus): string {
    return this.columns.find(c => c.status === status)?.label ?? status;
  }

  statusClass(status: IncidentStatus): string {
    switch (status) {
      case IncidentStatus.OUVERT: return 'ouvert';
      case IncidentStatus.EN_COURS: return 'en-cours';
      case IncidentStatus.RESOLU: return 'resolved';
      case IncidentStatus.CLOTURE: return 'closed';
      default: return 'ouvert';
    }
  }

  userInitial(username: string): string {
    return (username?.[0] ?? '?').toUpperCase();
  }

  private applyFilters(list: IncidentDashboardDTO[]): IncidentDashboardDTO[] {
    const q = this.searchQuery().trim().toLowerCase();
    const prio = this.priorityFilter();
    return list.filter(i => {
      const matchesSearch = !q || [
        i.reference,
        i.description,
        i.domaine,
        i.createdByUsername,
        i.createdByAgenceNom
      ].some(v => (v ?? '').toLowerCase().includes(q));
      const matchesPriority = prio === 'ALL' || i.priorite === prio;
      return matchesSearch && matchesPriority;
    });
  }
}
