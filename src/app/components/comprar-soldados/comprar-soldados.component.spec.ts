import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ComprarSoldadosComponent } from './comprar-soldados.component';

describe('ComprarSoldadosComponent', () => {
  let component: ComprarSoldadosComponent;
  let fixture: ComponentFixture<ComprarSoldadosComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ComprarSoldadosComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ComprarSoldadosComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
