import { ComponentFixture, TestBed } from '@angular/core/testing';

import { HistorialRepairComponent } from './historial-repair.component';

describe('HistorialRepairComponent', () => {
  let component: HistorialRepairComponent;
  let fixture: ComponentFixture<HistorialRepairComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [HistorialRepairComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(HistorialRepairComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
