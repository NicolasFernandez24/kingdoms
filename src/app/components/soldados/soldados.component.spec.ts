import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SoldadosComponent } from './soldados.component';

describe('SoldadosComponent', () => {
  let component: SoldadosComponent;
  let fixture: ComponentFixture<SoldadosComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SoldadosComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SoldadosComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
