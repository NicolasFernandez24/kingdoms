import { ComponentFixture, TestBed } from '@angular/core/testing';

import { VerEstructurasComponent } from './ver-estructuras.component';

describe('VerEstructurasComponent', () => {
  let component: VerEstructurasComponent;
  let fixture: ComponentFixture<VerEstructurasComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [VerEstructurasComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(VerEstructurasComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
