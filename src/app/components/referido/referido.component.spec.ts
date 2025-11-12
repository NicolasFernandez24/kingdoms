import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ReferidoComponent } from './referido.component';

describe('ReferidoComponent', () => {
  let component: ReferidoComponent;
  let fixture: ComponentFixture<ReferidoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ReferidoComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ReferidoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
