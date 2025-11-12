import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LandsEditDialogComponent } from './lands-edit-dialog.component';

describe('LandsEditDialogComponent', () => {
  let component: LandsEditDialogComponent;
  let fixture: ComponentFixture<LandsEditDialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [LandsEditDialogComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(LandsEditDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
