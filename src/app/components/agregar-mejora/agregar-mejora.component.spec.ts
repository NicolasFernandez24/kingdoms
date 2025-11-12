import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AgregarMejoraComponent } from './agregar-mejora.component';

describe('AgregarMejoraComponent', () => {
  let component: AgregarMejoraComponent;
  let fixture: ComponentFixture<AgregarMejoraComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [AgregarMejoraComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AgregarMejoraComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
