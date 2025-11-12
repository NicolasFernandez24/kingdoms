import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ManageTechnologiesComponent } from './manage-technologies.component';

describe('ManageTechnologiesComponent', () => {
  let component: ManageTechnologiesComponent;
  let fixture: ComponentFixture<ManageTechnologiesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ManageTechnologiesComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ManageTechnologiesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
