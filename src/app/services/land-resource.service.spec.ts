import { TestBed } from '@angular/core/testing';

import { LandResourceService } from './land-resource.service';

describe('LandResourceService', () => {
  let service: LandResourceService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(LandResourceService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
