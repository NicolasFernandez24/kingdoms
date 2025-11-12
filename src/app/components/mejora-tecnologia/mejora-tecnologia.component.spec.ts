import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MejoraTecnologiaComponent } from './mejora-tecnologia.component';

describe('MejoraTecnologiaComponent', () => {
  let component: MejoraTecnologiaComponent;
  let fixture: ComponentFixture<MejoraTecnologiaComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [MejoraTecnologiaComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MejoraTecnologiaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
