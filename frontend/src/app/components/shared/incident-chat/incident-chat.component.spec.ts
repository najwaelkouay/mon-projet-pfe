import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { of } from 'rxjs';
import { IncidentChatComponent } from './incident-chat.component';
import { IncidentService } from '../../../services/incident.service';
import { AuthService } from '../../../services/auth.service';
import { IncidentPriority, IncidentStatus } from '../../../models/incident.model';

describe('IncidentChatComponent', () => {
  let component: IncidentChatComponent;
  let fixture: ComponentFixture<IncidentChatComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [IncidentChatComponent, HttpClientTestingModule],
      providers: [
        {
          provide: IncidentService,
          useValue: { getMessages: () => of([]), postMessage: () => of({}) }
        },
        {
          provide: AuthService,
          useValue: { currentUser: () => ({ username: 'tester', role: 'ROLE_AGENCE_SIEGE' }) }
        }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(IncidentChatComponent);
    component = fixture.componentInstance;
    component.incident = {
      id: 1,
      reference: 'INC-TEST',
      domaine: 'APPLI-T24',
      description: 'test',
      status: IncidentStatus.OUVERT,
      priorite: IncidentPriority.MOYENNE,
      createdAt: new Date().toISOString(),
      createdByUsername: 'tester'
    };
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should treat non-closed incident as open', () => {
    expect(component.isOpen()).toBe(true);
  });
});
