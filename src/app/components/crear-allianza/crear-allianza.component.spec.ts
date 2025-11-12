import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CrearAllianzaComponent } from './crear-allianza.component';

describe('CrearAllianzaComponent', () => {
  let component: CrearAllianzaComponent;
  let fixture: ComponentFixture<CrearAllianzaComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [CrearAllianzaComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CrearAllianzaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
