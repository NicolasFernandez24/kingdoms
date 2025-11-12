import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TecnologiaCombateAdminComponent } from './tecnologia-combate-admin.component';

describe('TecnologiaCombateAdminComponent', () => {
  let component: TecnologiaCombateAdminComponent;
  let fixture: ComponentFixture<TecnologiaCombateAdminComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [TecnologiaCombateAdminComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TecnologiaCombateAdminComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
