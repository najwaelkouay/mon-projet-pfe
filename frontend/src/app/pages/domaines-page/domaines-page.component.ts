import { CommonModule } from '@angular/common';
import { Component, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AdminService, DomaineDTO } from '../../services/admin.service';

@Component({
  selector: 'app-domaines-page',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './domaines-page.component.html',
  styleUrl: './domaines-page.component.scss'
})
export class DomainesPageComponent implements OnInit {
  domaines = signal<DomaineDTO[]>([]);
  name = '';
  toast = signal('');

  constructor(private admin: AdminService) { }

  ngOnInit(): void { this.load(); }

  load(): void {
    this.admin.getDomaines().subscribe(d => this.domaines.set(d));
  }

  save(): void {
    const trimmed = this.name.trim();
    if (!trimmed) return;
    this.admin.createDomaine({ id: 0, name: trimmed }).subscribe({
      next: () => {
        this.name = '';
        this.toast.set('Domaine ajouté');
        setTimeout(() => this.toast.set(''), 3000);
        this.load();
      }
    });
  }

  remove(id: number): void {
    if (!confirm('Supprimer ce domaine ?')) return;
    this.admin.deleteDomaine(id).subscribe(() => this.load());
  }
}
