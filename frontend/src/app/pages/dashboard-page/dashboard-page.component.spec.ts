import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { of } from 'rxjs';
import { DashboardPageComponent } from './dashboard-page.component';
import { IncidentService } from '../../services/incident.service';
import { NavigationService } from '../../services/navigation.service';

describe('DashboardPageComponent', () => {
  let component: DashboardPageComponent;
  let fixture: ComponentFixture<DashboardPageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DashboardPageComponent, HttpClientTestingModule],
      providers: [
        {
          provide: IncidentService,
          useValue: { getDashboardIncidents: () => of([]) }
        },
        {
          provide: NavigationService,
          useValue: { isAgence: () => false, isAdmin: () => true, isSupport: () => false }
        }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(DashboardPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
