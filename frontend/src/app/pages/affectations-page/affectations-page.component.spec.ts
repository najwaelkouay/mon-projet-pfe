import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { of } from 'rxjs';
import { AffectationsPageComponent } from './affectations-page.component';
import { IncidentService } from '../../services/incident.service';
import { AdminService } from '../../services/admin.service';
import { NavigationService } from '../../services/navigation.service';

describe('AffectationsPageComponent', () => {
  let component: AffectationsPageComponent;
  let fixture: ComponentFixture<AffectationsPageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AffectationsPageComponent, HttpClientTestingModule],
      providers: [
        {
          provide: IncidentService,
          useValue: {
            getAssignments: () => of([]),
            getAllIncidents: () => of([])
          }
        },
        {
          provide: AdminService,
          useValue: { getUtilisateurs: () => of([]) }
        },
        {
          provide: NavigationService,
          useValue: { isAdmin: () => false, isSupport: () => true }
        }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(AffectationsPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
