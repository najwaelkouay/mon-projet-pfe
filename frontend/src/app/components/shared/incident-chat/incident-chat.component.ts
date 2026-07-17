import { CommonModule } from '@angular/common';
import {
  Component,
  ElementRef,
  EventEmitter,
  Input,
  OnDestroy,
  OnInit,
  Output,
  ViewChild,
  signal
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { IncidentService } from '../../../services/incident.service';
import { AuthService } from '../../../services/auth.service';
import { IncidentResponseDTO, IncidentStatus, MessageDTO } from '../../../models/incident.model';

@Component({
  selector: 'app-incident-chat',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './incident-chat.component.html',
  styleUrl: './incident-chat.component.scss'
})
export class IncidentChatComponent implements OnInit, OnDestroy {
  @Input({ required: true }) incident!: IncidentResponseDTO;
  @Output() closed = new EventEmitter<void>();
  @ViewChild('scrollAnchor') scrollAnchor?: ElementRef<HTMLDivElement>;

  messages = signal<MessageDTO[]>([]);
  loading = signal(true);
  sending = signal(false);
  error = signal('');
  draft = '';

  private pollHandle: ReturnType<typeof setInterval> | null = null;

  constructor(private incidentService: IncidentService, private auth: AuthService) { }

  ngOnInit(): void {
    this.loadMessages(true);
    if (this.isOpen()) {
      this.pollHandle = setInterval(() => this.loadMessages(false), 5000);
    }
  }

  ngOnDestroy(): void {
    if (this.pollHandle) {
      clearInterval(this.pollHandle);
    }
  }

  isOpen(): boolean {
    return this.incident.status !== IncidentStatus.CLOTURE;
  }

  currentUsername(): string {
    return this.auth.currentUser()?.username ?? '';
  }

  isMine(message: MessageDTO): boolean {
    return message.senderUsername === this.currentUsername();
  }

  senderLabel(message: MessageDTO): string {
    const role = message.senderRole ?? '';
    if (role.includes('ADMIN')) return 'Admin DSI';
    if (role.includes('SUPPORT')) return 'Technicien';
    if (role.includes('AGENCE')) return 'Demandeur';
    return message.senderUsername;
  }

  initial(message: MessageDTO): string {
    return (message.senderUsername?.[0] ?? '?').toUpperCase();
  }

  loadMessages(showSpinner: boolean): void {
    if (showSpinner) this.loading.set(true);
    this.incidentService.getMessages(this.incident.id).subscribe({
      next: data => {
        const grew = data.length !== this.messages().length;
        this.messages.set(data);
        this.loading.set(false);
        if (grew) {
          setTimeout(() => this.scrollToBottom(), 0);
        }
      },
      error: () => {
        this.loading.set(false);
        this.error.set('Impossible de charger la discussion.');
      }
    });
  }

  send(): void {
    const content = this.draft.trim();
    if (!content || this.sending() || !this.isOpen()) return;

    this.sending.set(true);
    this.error.set('');
    this.incidentService.postMessage({ incidentId: this.incident.id, content }).subscribe({
      next: msg => {
        this.messages.update(list => [...list, msg]);
        this.draft = '';
        this.sending.set(false);
        setTimeout(() => this.scrollToBottom(), 0);
      },
      error: e => {
        this.sending.set(false);
        this.error.set(this.extractError(e));
      }
    });
  }

  close(): void {
    this.closed.emit();
  }

  private scrollToBottom(): void {
    this.scrollAnchor?.nativeElement?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }

  private extractError(e: unknown): string {
    const err = e as { error?: string | { error?: string; message?: string }; message?: string };
    if (typeof err?.error === 'string') return err.error;
    if (err?.error && typeof err.error === 'object') return err.error.error || err.error.message || 'Erreur';
    return err?.message || 'Erreur';
  }
}
