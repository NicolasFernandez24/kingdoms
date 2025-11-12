import { ComponentFixture, TestBed } from '@angular/core/testing';

import { VerNivelesTecnologiaComponent } from './ver-niveles-tecnologia.component';

describe('VerNivelesTecnologiaComponent', () => {
  let component: VerNivelesTecnologiaComponent;
  let fixture: ComponentFixture<VerNivelesTecnologiaComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [VerNivelesTecnologiaComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(VerNivelesTecnologiaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
