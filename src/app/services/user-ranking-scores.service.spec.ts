import { TestBed } from '@angular/core/testing';

import { UserRankingScoresService } from './user-ranking-scores.service';

describe('UserRankingScoresService', () => {
  let service: UserRankingScoresService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(UserRankingScoresService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
