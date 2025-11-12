import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TournamentBattleComponent } from './tournament-battle.component';

describe('TournamentBattleComponent', () => {
  let component: TournamentBattleComponent;
  let fixture: ComponentFixture<TournamentBattleComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [TournamentBattleComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TournamentBattleComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
