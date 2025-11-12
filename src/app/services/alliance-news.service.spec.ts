import { TestBed } from '@angular/core/testing';

import { AllianceNewsService } from './alliance-news.service';

describe('AllianceNewsService', () => {
  let service: AllianceNewsService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(AllianceNewsService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
