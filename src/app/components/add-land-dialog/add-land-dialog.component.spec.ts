import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AddLandDialogComponent } from './add-land-dialog.component';

describe('AddLandDialogComponent', () => {
  let component: AddLandDialogComponent;
  let fixture: ComponentFixture<AddLandDialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [AddLandDialogComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AddLandDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
