import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ResourceHistorialComponent } from './resource-historial.component';

describe('ResourceHistorialComponent', () => {
  let component: ResourceHistorialComponent;
  let fixture: ComponentFixture<ResourceHistorialComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ResourceHistorialComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ResourceHistorialComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
