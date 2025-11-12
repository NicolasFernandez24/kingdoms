import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LandsAdminComponent } from './lands-admin.component';

describe('LandsAdminComponent', () => {
  let component: LandsAdminComponent;
  let fixture: ComponentFixture<LandsAdminComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [LandsAdminComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(LandsAdminComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
