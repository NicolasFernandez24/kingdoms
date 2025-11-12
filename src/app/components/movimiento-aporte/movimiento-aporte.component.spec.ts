import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MovimientoAporteComponent } from './movimiento-aporte.component';

describe('MovimientoAporteComponent', () => {
  let component: MovimientoAporteComponent;
  let fixture: ComponentFixture<MovimientoAporteComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [MovimientoAporteComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MovimientoAporteComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
