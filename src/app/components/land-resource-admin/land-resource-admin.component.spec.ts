import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LandResourceAdminComponent } from './land-resource-admin.component';

describe('LandResourceAdminComponent', () => {
  let component: LandResourceAdminComponent;
  let fixture: ComponentFixture<LandResourceAdminComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [LandResourceAdminComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(LandResourceAdminComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
