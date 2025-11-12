import { TestBed } from '@angular/core/testing';

import { ActiveConquestService } from './active-conquest.service';

describe('ActiveConquestService', () => {
  let service: ActiveConquestService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ActiveConquestService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
