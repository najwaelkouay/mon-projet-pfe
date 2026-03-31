import { Component, Input, OnInit, signal, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IncidentService } from '../../services/incident.service';
import { MessageDTO, MessageCreateDTO } from '../../models/incident.model';

@Component({
  selector: 'app-incident-conversation',
  standalone: true,
  imports: [CommonModule, FormsModule],
  styles: [`
    .conv-box { background: #f8fafc; border-radius: 12px; border: 1px solid var(--border); display: flex; flex-direction: column; height: 100%; max-height: 500px; }
    .conv-header { padding: 12px 16px; border-bottom: 1px solid var(--border); background: white; border-top-left-radius: 12px; border-top-right-radius: 12px; }
    .conv-title { font-size: 12px; font-weight: 800; color: var(--primary); text-transform: uppercase; letter-spacing: 0.5px; }
    .msg-list { flex: 1; overflow-y: auto; padding: 16px; display: flex; flex-direction: column; gap: 12px; }
    .msg-item { max-width: 85%; padding: 10px 14px; border-radius: 14px; font-size: 13px; line-height: 1.4; position: relative; }
    .msg-received { align-self: flex-start; background: white; border: 1px solid var(--border); color: var(--primary); border-bottom-left-radius: 2px; }
    .msg-sent { align-self: flex-end; background: var(--primary); color: white; border-bottom-right-radius: 2px; }
    .msg-meta { font-size: 9px; margin-bottom: 4px; font-weight: 700; opacity: 0.7; display: flex; justify-content: space-between; }
    .msg-content { word-break: break-word; }
    .msg-input-area { padding: 12px; background: white; border-top: 1px solid var(--border); border-bottom-left-radius: 12px; border-bottom-right-radius: 12px; }
    .input-row { display: flex; gap: 8px; align-items: flex-end; }
    .msg-input { flex: 1; background: #f1f5f9; border: 1px solid transparent; border-radius: 10px; padding: 10px 14px; font-size: 13px; font-family: inherit; resize: none; outline: none; transition: all 0.2s; }
    .msg-input:focus { background: white; border-color: var(--secondary); box-shadow: 0 0 0 3px rgba(197,160,89,0.1); }
    .send-btn { background: var(--secondary); color: white; border: none; width: 38px; height: 38px; border-radius: 10px; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: transform 0.1s; }
    .send-btn:active { transform: scale(0.92); }
    .send-btn:disabled { opacity: 0.5; cursor: not-allowed; }
    .attach-btn { color: var(--t3); background: none; border: none; padding: 5px; cursor: pointer; border-radius: 50%; }
    .attach-btn:hover { background: #f1f5f9; color: var(--primary); }
    .msg-attachment { margin-top: 8px; border-radius: 6px; overflow: hidden; cursor: pointer; border: 1px solid rgba(0,0,0,0.1); }
  `],
  template: `
    <div class="conv-box">
      <div class="conv-header">
        <span class="conv-title">💬 Investigation Thread</span>
      </div>
      
      <div class="msg-list" #scrollContainer>
        <div *ngFor="let m of messages()" [class]="'msg-item ' + (isMe(m.senderUsername) ? 'msg-sent' : 'msg-received')">
          <div class="msg-meta">
            <span>{{ m.senderUsername }}</span>
            <span>{{ m.createdAt | date:'HH:mm' }}</span>
          </div>
          <div class="msg-content">{{ m.content }}</div>
          <div *ngIf="m.attachment" class="msg-attachment" (click)="viewFile(m.attachment)">
            <img *ngIf="isImg(m.attachment)" [src]="m.attachment" style="max-width:100%; display:block;" />
            <div *ngIf="!isImg(m.attachment)" style="padding:8px; font-size:10px; text-decoration:underline;">View attachment</div>
          </div>
        </div>
        <div *ngIf="messages().length === 0" style="text-align:center; padding:40px; color:var(--t3); font-size:12px;">
          No messages yet. Start the conversation.
        </div>
      </div>

      <div class="msg-input-area">
        <div *ngIf="tempAttachment" style="font-size:10px; color:var(--secondary); font-weight:700; margin-bottom:6px; display:flex; align-items:center; gap:5px;">
           📎 File attached ({{ tempFileName }}) 
           <button (click)="tempAttachment=null" style="border:none;background:none;color:var(--error);cursor:pointer;">✕</button>
        </div>
        <div class="input-row">
          <button (click)="fileIn.click()" class="attach-btn" title="Attach file">
            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" style="width:18px;height:18px;"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13"/></svg>
          </button>
          <input #fileIn type="file" (change)="onFile($event)" style="display:none" />
          
          <textarea [(ngModel)]="newMsg" (keydown.enter)="onEnter($event)" 
            placeholder="Type a message..." rows="1" class="msg-input"></textarea>
            
          <button (click)="send()" [disabled]="!newMsg.trim() && !tempAttachment" class="send-btn">
            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" style="width:18px;height:18px;"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"/></svg>
          </button>
        </div>
      </div>
    </div>
  `
})
export class IncidentConversationComponent implements OnInit {
  @Input() incidentId!: number;
  @Input() currentUser!: string;

  messages = signal<MessageDTO[]>([]);
  newMsg = '';
  tempAttachment: string | null = null;
  tempFileName = '';

  constructor(private svc: IncidentService) {
    // Reload messages when incidentId changes
    effect(() => {
      if (this.incidentId) { this.load(); }
    }, { allowSignalWrites: true });
  }

  ngOnInit() { this.load(); }

  load() {
    if (!this.incidentId) return;
    this.svc.getMessages(this.incidentId).subscribe(m => this.messages.set(m));
  }

  isMe(sender: string) { return sender === this.currentUser; }
  isImg(b64: string) { return b64.startsWith('data:image/'); }

  onEnter(e: any) {
    if (!e.shiftKey) { e.preventDefault(); this.send(); }
  }

  onFile(e: any) {
    const file = e.target.files[0];
    if (!file) return;
    this.tempFileName = file.name;
    const reader = new FileReader();
    reader.onload = () => { this.tempAttachment = reader.result as string; };
    reader.readAsDataURL(file);
  }

  send() {
    if (!this.newMsg.trim() && !this.tempAttachment) return;
    const dto: MessageCreateDTO = {
      incidentId: this.incidentId,
      content: this.newMsg.trim() || 'Sent an attachment',
      attachment: this.tempAttachment || undefined
    };

    this.svc.postMessage(dto).subscribe(m => {
      this.messages.update(arr => [...arr, m]);
      this.newMsg = '';
      this.tempAttachment = null;
      this.tempFileName = '';
    });
  }

  viewFile(b64: string) {
    if (this.isImg(b64)) {
       const win = window.open();
       win?.document.write(`<img src="${b64}" style="max-width:100%; height:auto;" />`);
    } else {
       const win = window.open();
       win?.document.write(`<iframe src="${b64}" frameborder="0" style="width:100%; height:100%;" allowfullscreen></iframe>`);
    }
  }
}
