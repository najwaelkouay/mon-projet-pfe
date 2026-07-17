import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { of } from 'rxjs';
import { DomainesPageComponent } from './domaines-page.component';
import { AdminService } from '../../services/admin.service';

describe('DomainesPageComponent', () => {
  let component: DomainesPageComponent;
  let fixture: ComponentFixture<DomainesPageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DomainesPageComponent, HttpClientTestingModule],
      providers: [
        { provide: AdminService, useValue: { getDomaines: () => of([]) } }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(DomainesPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
