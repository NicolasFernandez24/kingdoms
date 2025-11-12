import { TestBed } from '@angular/core/testing';

import { AllianceMineUserService } from './alliance-mine-user.service';

describe('AllianceMineUserService', () => {
  let service: AllianceMineUserService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(AllianceMineUserService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
