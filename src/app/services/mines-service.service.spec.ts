import { TestBed } from '@angular/core/testing';

import { MinesServiceService } from './mines-service.service';

describe('MinesServiceService', () => {
  let service: MinesServiceService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(MinesServiceService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
