import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EditarEstructuraComponent } from './editar-estructura.component';

describe('EditarEstructuraComponent', () => {
  let component: EditarEstructuraComponent;
  let fixture: ComponentFixture<EditarEstructuraComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [EditarEstructuraComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(EditarEstructuraComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
