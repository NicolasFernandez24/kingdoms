import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LandDetailModalComponent } from './land-detail-modal.component';

describe('LandDetailModalComponent', () => {
  let component: LandDetailModalComponent;
  let fixture: ComponentFixture<LandDetailModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [LandDetailModalComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(LandDetailModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
