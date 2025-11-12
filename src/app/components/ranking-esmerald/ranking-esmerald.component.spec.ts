import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RankingEsmeraldComponent } from './ranking-esmerald.component';

describe('RankingEsmeraldComponent', () => {
  let component: RankingEsmeraldComponent;
  let fixture: ComponentFixture<RankingEsmeraldComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [RankingEsmeraldComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(RankingEsmeraldComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
