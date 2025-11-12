import { ComponentFixture, TestBed } from '@angular/core/testing';

import { VerTecnologiasComponent } from './ver-tecnologias.component';

describe('VerTecnologiasComponent', () => {
  let component: VerTecnologiasComponent;
  let fixture: ComponentFixture<VerTecnologiasComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [VerTecnologiasComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(VerTecnologiasComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
