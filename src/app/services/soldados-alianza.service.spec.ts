import { TestBed } from '@angular/core/testing';

import { SoldadosAlianzaService } from './soldados-alianza.service';

describe('SoldadosAlianzaService', () => {
  let service: SoldadosAlianzaService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(SoldadosAlianzaService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
