import { TestBed } from '@angular/core/testing';

import { SoldadosServiceService } from './soldados-service.service';

describe('SoldadosServiceService', () => {
  let service: SoldadosServiceService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(SoldadosServiceService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
