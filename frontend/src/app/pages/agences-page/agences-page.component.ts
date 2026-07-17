import { CommonModule } from '@angular/common';
import { Component, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AdminService, AgenceCreateDTO, AgenceDTO } from '../../services/admin.service';

@Component({
  selector: 'app-agences-page',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './agences-page.component.html',
  styleUrl: './agences-page.component.scss'
})
export class AgencesPageComponent implements OnInit {
  agences = signal<AgenceDTO[]>([]);
  editId = 0;
  form: AgenceCreateDTO = { code: '', nom: '', ville: '' };
  toast = signal('');

  constructor(private admin: AdminService) { }

  ngOnInit(): void { this.load(); }

  load(): void {
    this.admin.getAgences().subscribe(a => this.agences.set(a));
  }

  save(): void {
    const obs = this.editId ? this.admin.updateAgence(this.editId, this.form) : this.admin.createAgence(this.form);
    obs.subscribe({
      next: () => { this.toast.set('Agence enregistrée'); setTimeout(() => this.toast.set(''), 3000); this.editId = 0; this.form = { code: '', nom: '', ville: '' }; this.load(); }
    });
  }

  edit(a: AgenceDTO): void {
    this.editId = a.id;
    this.form = { code: a.code, nom: a.nom, ville: a.ville };
  }

  remove(id: number): void {
    if (!confirm('Supprimer cette agence ?')) return;
    this.admin.deleteAgence(id).subscribe(() => this.load());
  }
}
