import { ComponentFixture, TestBed } from '@angular/core/testing';

import { StructureUpgradeHistoryComponent } from './structure-upgrade-history.component';

describe('StructureUpgradeHistoryComponent', () => {
  let component: StructureUpgradeHistoryComponent;
  let fixture: ComponentFixture<StructureUpgradeHistoryComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [StructureUpgradeHistoryComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(StructureUpgradeHistoryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
