import { ComponentFixture, TestBed } from '@angular/core/testing';

import { HistorialReferidoAdminComponent } from './historial-referido-admin.component';

describe('HistorialReferidoAdminComponent', () => {
  let component: HistorialReferidoAdminComponent;
  let fixture: ComponentFixture<HistorialReferidoAdminComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [HistorialReferidoAdminComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(HistorialReferidoAdminComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
