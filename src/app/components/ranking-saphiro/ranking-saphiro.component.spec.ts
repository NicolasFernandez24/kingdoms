import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RankingSaphiroComponent } from './ranking-saphiro.component';

describe('RankingSaphiroComponent', () => {
  let component: RankingSaphiroComponent;
  let fixture: ComponentFixture<RankingSaphiroComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [RankingSaphiroComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(RankingSaphiroComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
