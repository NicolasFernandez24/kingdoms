import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RankingNuggetsComponent } from './ranking-nuggets.component';

describe('RankingNuggetsComponent', () => {
  let component: RankingNuggetsComponent;
  let fixture: ComponentFixture<RankingNuggetsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [RankingNuggetsComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(RankingNuggetsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
