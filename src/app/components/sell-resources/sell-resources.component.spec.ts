import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SellResourcesComponent } from './sell-resources.component';

describe('SellResourcesComponent', () => {
  let component: SellResourcesComponent;
  let fixture: ComponentFixture<SellResourcesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SellResourcesComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SellResourcesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
