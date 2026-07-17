import { CommonModule } from '@angular/common';
import {
  Component,
  ElementRef,
  ViewChild,
  signal
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AssistantMessage, AssistantService } from '../../../services/assistant.service';

interface ChatEntry {
  role: 'user' | 'model';
  text: string;
}

@Component({
  selector: 'app-chatbot',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './chatbot.component.html',
  styleUrl: './chatbot.component.scss'
})
export class ChatbotComponent {
  @ViewChild('scrollAnchor') scrollAnchor?: ElementRef<HTMLDivElement>;

  open = signal(false);
  sending = signal(false);
  error = signal('');
  draft = '';
  messages = signal<ChatEntry[]>([
    { role: 'model', text: 'Bonjour ! Je suis l\'assistant T24 Ticketing. Comment puis-je vous aider ?' }
  ]);

  constructor(private assistant: AssistantService) { }

  toggle(): void {
    this.open.update(v => !v);
    if (this.open()) {
      setTimeout(() => this.scrollToBottom(), 0);
    }
  }

  send(): void {
    const content = this.draft.trim();
    if (!content || this.sending()) return;

    this.error.set('');
    this.messages.update(list => [...list, { role: 'user', text: content }]);
    this.draft = '';
    this.sending.set(true);
    setTimeout(() => this.scrollToBottom(), 0);

    const history: AssistantMessage[] = this.messages()
      .slice(0, -1)
      .map(m => ({ role: m.role, text: m.text }));

    this.assistant.chat(content, history).subscribe({
      next: res => {
        this.messages.update(list => [...list, { role: 'model', text: res.reply }]);
        this.sending.set(false);
        setTimeout(() => this.scrollToBottom(), 0);
      },
      error: e => {
        this.sending.set(false);
        this.error.set(this.extractError(e));
      }
    });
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
