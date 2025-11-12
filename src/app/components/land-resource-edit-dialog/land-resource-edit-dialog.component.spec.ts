import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LandResourceEditDialogComponent } from './land-resource-edit-dialog.component';

describe('LandResourceEditDialogComponent', () => {
  let component: LandResourceEditDialogComponent;
  let fixture: ComponentFixture<LandResourceEditDialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [LandResourceEditDialogComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(LandResourceEditDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
