import { ComponentFixture, TestBed } from '@angular/core/testing';

import { HistorialJugadoresComponent } from './historial-jugadores.component';

describe('HistorialJugadoresComponent', () => {
  let component: HistorialJugadoresComponent;
  let fixture: ComponentFixture<HistorialJugadoresComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [HistorialJugadoresComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(HistorialJugadoresComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
