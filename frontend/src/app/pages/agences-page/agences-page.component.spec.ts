import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { of } from 'rxjs';
import { AgencesPageComponent } from './agences-page.component';
import { AdminService } from '../../services/admin.service';

describe('AgencesPageComponent', () => {
  let component: AgencesPageComponent;
  let fixture: ComponentFixture<AgencesPageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AgencesPageComponent, HttpClientTestingModule],
      providers: [
        { provide: AdminService, useValue: { getAgences: () => of([]) } }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(AgencesPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
