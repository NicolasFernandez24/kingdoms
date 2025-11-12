import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RetirosAdminComponent } from './retiros-admin.component';

describe('RetirosAdminComponent', () => {
  let component: RetirosAdminComponent;
  let fixture: ComponentFixture<RetirosAdminComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [RetirosAdminComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(RetirosAdminComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
