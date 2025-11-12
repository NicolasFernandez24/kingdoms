import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ResourcesAdminComponent } from './resources-admin.component';

describe('ResourcesAdminComponent', () => {
  let component: ResourcesAdminComponent;
  let fixture: ComponentFixture<ResourcesAdminComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ResourcesAdminComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ResourcesAdminComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
