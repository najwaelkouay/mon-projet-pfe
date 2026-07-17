import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { of } from 'rxjs';
import { UtilisateursPageComponent } from './utilisateurs-page.component';
import { AdminService } from '../../services/admin.service';

describe('UtilisateursPageComponent', () => {
  let component: UtilisateursPageComponent;
  let fixture: ComponentFixture<UtilisateursPageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UtilisateursPageComponent, HttpClientTestingModule],
      providers: [
        {
          provide: AdminService,
          useValue: {
            getUtilisateurs: () => of([]),
            getRoles: () => of([]),
            getAgences: () => of([]),
            getDomaines: () => of([])
          }
        }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(UtilisateursPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
