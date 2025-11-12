import { TestBed } from '@angular/core/testing';

import { LandsServiceService } from './lands-service.service';

describe('LandsServiceService', () => {
  let service: LandsServiceService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(LandsServiceService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
