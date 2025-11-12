import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ManageMinesComponent } from './manage-mines.component';

describe('ManageMinesComponent', () => {
  let component: ManageMinesComponent;
  let fixture: ComponentFixture<ManageMinesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ManageMinesComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ManageMinesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
