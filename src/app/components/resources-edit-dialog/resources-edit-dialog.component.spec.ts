import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ResourcesEditDialogComponent } from './resources-edit-dialog.component';

describe('ResourcesEditDialogComponent', () => {
  let component: ResourcesEditDialogComponent;
  let fixture: ComponentFixture<ResourcesEditDialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ResourcesEditDialogComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ResourcesEditDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
