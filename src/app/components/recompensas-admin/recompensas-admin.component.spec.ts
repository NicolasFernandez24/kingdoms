import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RecompensasAdminComponent } from './recompensas-admin.component';

describe('RecompensasAdminComponent', () => {
  let component: RecompensasAdminComponent;
  let fixture: ComponentFixture<RecompensasAdminComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [RecompensasAdminComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(RecompensasAdminComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
