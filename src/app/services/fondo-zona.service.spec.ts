import { TestBed } from '@angular/core/testing';

import { FondoZonaService } from './fondo-zona.service';

describe('FondoZonaService', () => {
  let service: FondoZonaService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(FondoZonaService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
