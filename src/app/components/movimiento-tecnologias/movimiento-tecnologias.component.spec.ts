import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MovimientoTecnologiasComponent } from './movimiento-tecnologias.component';

describe('MovimientoTecnologiasComponent', () => {
  let component: MovimientoTecnologiasComponent;
  let fixture: ComponentFixture<MovimientoTecnologiasComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [MovimientoTecnologiasComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MovimientoTecnologiasComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
