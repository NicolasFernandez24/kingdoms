import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ComprarSoldadosAlianzaComponent } from './comprar-soldados-alianza.component';

describe('ComprarSoldadosAlianzaComponent', () => {
  let component: ComprarSoldadosAlianzaComponent;
  let fixture: ComponentFixture<ComprarSoldadosAlianzaComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ComprarSoldadosAlianzaComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ComprarSoldadosAlianzaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
