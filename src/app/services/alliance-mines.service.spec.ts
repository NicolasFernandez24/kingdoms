import { TestBed } from '@angular/core/testing';

import { AllianceMinesService } from './alliance-mines.service';

describe('AllianceMinesService', () => {
  let service: AllianceMinesService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(AllianceMinesService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
