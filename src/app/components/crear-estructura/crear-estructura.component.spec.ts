import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CrearEstructuraComponent } from './crear-estructura.component';

describe('CrearEstructuraComponent', () => {
  let component: CrearEstructuraComponent;
  let fixture: ComponentFixture<CrearEstructuraComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [CrearEstructuraComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CrearEstructuraComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
