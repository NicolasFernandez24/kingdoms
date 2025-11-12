import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GameSettingsAdminComponent } from './game-settings-admin.component';

describe('GameSettingsAdminComponent', () => {
  let component: GameSettingsAdminComponent;
  let fixture: ComponentFixture<GameSettingsAdminComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [GameSettingsAdminComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(GameSettingsAdminComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
