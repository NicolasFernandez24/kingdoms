import { TestBed } from '@angular/core/testing';

import { TecnologiaCombateService } from './tecnologia-combate.service';

describe('TecnologiaCombateService', () => {
  let service: TecnologiaCombateService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(TecnologiaCombateService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
