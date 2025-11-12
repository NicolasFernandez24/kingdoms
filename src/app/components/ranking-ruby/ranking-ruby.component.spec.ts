import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RankingRubyComponent } from './ranking-ruby.component';

describe('RankingRubyComponent', () => {
  let component: RankingRubyComponent;
  let fixture: ComponentFixture<RankingRubyComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [RankingRubyComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(RankingRubyComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
