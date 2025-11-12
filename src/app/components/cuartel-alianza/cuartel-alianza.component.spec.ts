import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CuartelAlianzaComponent } from './cuartel-alianza.component';

describe('CuartelAlianzaComponent', () => {
  let component: CuartelAlianzaComponent;
  let fixture: ComponentFixture<CuartelAlianzaComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [CuartelAlianzaComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CuartelAlianzaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
