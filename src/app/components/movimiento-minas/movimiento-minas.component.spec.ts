import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MovimientoMinasComponent } from './movimiento-minas.component';

describe('MovimientoMinasComponent', () => {
  let component: MovimientoMinasComponent;
  let fixture: ComponentFixture<MovimientoMinasComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [MovimientoMinasComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MovimientoMinasComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
