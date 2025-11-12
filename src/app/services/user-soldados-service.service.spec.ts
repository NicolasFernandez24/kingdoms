import { TestBed } from '@angular/core/testing';

import { UserSoldadosServiceService } from './user-soldados-service.service';

describe('UserSoldadosServiceService', () => {
  let service: UserSoldadosServiceService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(UserSoldadosServiceService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
