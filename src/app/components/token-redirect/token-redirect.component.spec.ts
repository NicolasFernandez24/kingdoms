import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TokenRedirectComponent } from './token-redirect.component';

describe('TokenRedirectComponent', () => {
  let component: TokenRedirectComponent;
  let fixture: ComponentFixture<TokenRedirectComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [TokenRedirectComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TokenRedirectComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
