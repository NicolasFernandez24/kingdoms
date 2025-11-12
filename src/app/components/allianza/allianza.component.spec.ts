import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AllianzaComponent } from './allianza.component';

describe('AllianzaComponent', () => {
  let component: AllianzaComponent;
  let fixture: ComponentFixture<AllianzaComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [AllianzaComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AllianzaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
