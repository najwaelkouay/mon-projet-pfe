import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { of } from 'rxjs';
import { IncidentsPageComponent } from './incidents-page.component';
import { IncidentService } from '../../services/incident.service';
import { NavigationService } from '../../services/navigation.service';

describe('IncidentsPageComponent', () => {
  let component: IncidentsPageComponent;
  let fixture: ComponentFixture<IncidentsPageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [IncidentsPageComponent, HttpClientTestingModule],
      providers: [
        {
          provide: IncidentService,
          useValue: {
            getMyIncidents: () => of([]),
            getAssignedIncidents: () => of([]),
            getAllIncidents: () => of([]),
            getDomaines: () => of([])
          }
        },
        {
          provide: NavigationService,
          useValue: { isAgence: () => true, isAdmin: () => false, isSupport: () => false }
        }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(IncidentsPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
