import { TestBed } from '@angular/core/testing';

import { PageButtonService } from './page-button.service';

describe('PageButtonService', () => {
  let service: PageButtonService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(PageButtonService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
