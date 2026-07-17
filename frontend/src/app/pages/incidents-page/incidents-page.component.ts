import { CommonModule } from '@angular/common';
import { Component, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { IncidentService } from '../../services/incident.service';
import { NavigationService } from '../../services/navigation.service';
import { IncidentChatComponent } from '../../components/shared/incident-chat/incident-chat.component';
import {
  DomaineDTO,
  IncidentCreateDTO,
  IncidentPriority,
  IncidentResponseDTO
} from '../../models/incident.model';

@Component({
  selector: 'app-incidents-page',
  standalone: true,
  imports: [CommonModule, FormsModule, IncidentChatComponent],
  templateUrl: './incidents-page.component.html',
  styleUrl: './incidents-page.component.scss'
})
export class IncidentsPageComponent implements OnInit {
  readonly IncidentPriority = IncidentPriority;
  incidents = signal<IncidentResponseDTO[]>([]);
  domaines = signal<DomaineDTO[]>([]);
  loading = signal(true);
  creating = signal(false);
  toast = signal('');
  toastType = signal<'success' | 'error'>('success');

  createForm: IncidentCreateDTO = {
    domaineId: 0,
    description: '',
    priorite: IncidentPriority.MOYENNE
  };

  attachmentName = signal('');
  attachmentPreview = signal('');
  attachmentError = signal('');

  chatIncident = signal<IncidentResponseDTO | null>(null);

  private readonly maxAttachmentBytes = 5 * 1024 * 1024;
  private readonly allowedTypes = [
    'image/jpeg', 'image/png', 'image/gif', 'image/webp',
    'application/pdf',
    'text/plain',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ];

  constructor(private incidentService: IncidentService, public nav: NavigationService) { }

  ngOnInit(): void {
    if (this.nav.isAgence()) {
      this.incidentService.getDomaines().subscribe(d => this.domaines.set(d));
    }
    this.loadIncidents();
  }

  loadIncidents(): void {
    this.loading.set(true);
    const source = this.nav.isAgence()
      ? this.incidentService.getMyIncidents()
      : this.nav.isSupport()
        ? this.incidentService.getAssignedIncidents()
        : this.incidentService.getAllIncidents();

    source.subscribe({
      next: data => { this.incidents.set(data); this.loading.set(false); },
      error: () => { this.loading.set(false); this.notify('Erreur de chargement', 'error'); }
    });
  }

  createIncident(): void {
    if (!this.createForm.domaineId || !this.createForm.description.trim()) {
      this.notify('Veuillez remplir tous les champs', 'error');
      return;
    }
    this.creating.set(true);
    this.incidentService.createIncident(this.createForm).subscribe({
      next: () => {
        this.resetCreateForm();
        this.creating.set(false);
        this.notify('Ticket créé avec succès', 'success');
        this.loadIncidents();
      },
      error: e => {
        this.creating.set(false);
        this.notify(this.extractError(e), 'error');
      }
    });
  }

  process(i: IncidentResponseDTO): void {
    this.incidentService.processIncident(i.id).subscribe({
      next: () => { this.notify('Statut mis à jour : En cours', 'success'); this.loadIncidents(); },
      error: e => this.notify(this.extractError(e), 'error')
    });
  }

  resolve(i: IncidentResponseDTO): void {
    this.incidentService.resolveIncident(i.id).subscribe({
      next: () => { this.notify('Ticket résolu', 'success'); this.loadIncidents(); },
      error: e => this.notify(this.extractError(e), 'error')
    });
  }

  close(i: IncidentResponseDTO): void {
    this.incidentService.closeIncident(i.id).subscribe({
      next: () => { this.notify('Ticket clôturé', 'success'); this.loadIncidents(); },
      error: e => this.notify(this.extractError(e), 'error')
    });
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;

    this.attachmentError.set('');

    if (file.size > this.maxAttachmentBytes) {
      this.attachmentError.set('Fichier trop volumineux (max 5 Mo).');
      input.value = '';
      return;
    }

    if (!this.allowedTypes.includes(file.type)) {
      this.attachmentError.set('Format non supporté. Utilisez une image, PDF ou document Word.');
      input.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      this.createForm.attachment = result;
      this.attachmentName.set(file.name);
      this.attachmentPreview.set(file.type.startsWith('image/') ? result : '');
    };
    reader.onerror = () => {
      this.attachmentError.set('Impossible de lire le fichier.');
      input.value = '';
    };
    reader.readAsDataURL(file);
  }

  removeAttachment(fileInput: HTMLInputElement): void {
    this.createForm.attachment = undefined;
    this.attachmentName.set('');
    this.attachmentPreview.set('');
    this.attachmentError.set('');
    fileInput.value = '';
  }

  isImageAttachment(attachment?: string): boolean {
    return !!attachment?.startsWith('data:image/');
  }

  openChat(incident: IncidentResponseDTO): void {
    this.chatIncident.set(incident);
  }

  closeChat(): void {
    this.chatIncident.set(null);
    this.loadIncidents();
  }

  private resetCreateForm(): void {
    this.createForm = { domaineId: 0, description: '', priorite: IncidentPriority.MOYENNE };
    this.attachmentName.set('');
    this.attachmentPreview.set('');
    this.attachmentError.set('');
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
