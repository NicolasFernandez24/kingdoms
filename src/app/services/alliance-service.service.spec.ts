import { TestBed } from '@angular/core/testing';

import { AllianceServiceService } from './alliance-service.service';

describe('AllianceServiceService', () => {
  let service: AllianceServiceService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(AllianceServiceService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
