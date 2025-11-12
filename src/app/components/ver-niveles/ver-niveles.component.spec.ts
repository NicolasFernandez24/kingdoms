import { ComponentFixture, TestBed } from '@angular/core/testing';

import { VerNivelesComponent } from './ver-niveles.component';

describe('VerNivelesComponent', () => {
  let component: VerNivelesComponent;
  let fixture: ComponentFixture<VerNivelesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [VerNivelesComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(VerNivelesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
