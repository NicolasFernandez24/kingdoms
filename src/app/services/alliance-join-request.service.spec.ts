import { TestBed } from '@angular/core/testing';

import { AllianceJoinRequestService } from './alliance-join-request.service';

describe('AllianceJoinRequestService', () => {
  let service: AllianceJoinRequestService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(AllianceJoinRequestService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
