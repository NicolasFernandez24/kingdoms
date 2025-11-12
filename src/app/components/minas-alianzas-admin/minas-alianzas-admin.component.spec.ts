import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MinasAlianzasAdminComponent } from './minas-alianzas-admin.component';

describe('MinasAlianzasAdminComponent', () => {
  let component: MinasAlianzasAdminComponent;
  let fixture: ComponentFixture<MinasAlianzasAdminComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [MinasAlianzasAdminComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MinasAlianzasAdminComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
