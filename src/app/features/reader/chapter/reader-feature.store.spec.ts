import { TestBed } from '@angular/core/testing';

import { ChapterDto } from '../../../core/api/models/chapter.models';
import { NovelsApiService } from '../../../core/api/services/novels-api.service';
import { ReaderFeatureStore } from './reader-feature.store';

describe('ReaderFeatureStore', () => {
  it('loads chapter and exposes next navigation', async () => {
    const chapter: ChapterDto = {
      id: 'c1',
      novelId: 'n1',
      volumeNumber: 1,
      chapterNumber: 1,
      chapterSubNumber: 0,
      languageCode: 'en',
      title: 'Chapter 1',
      content: 'Chapter content',
      createdAt: '2026-01-01T00:00:00.000Z',
      navigation: {
        prev: null,
        next: {
          volumeNumber: 1,
          chapterNumber: 2,
          chapterSubNumber: 0,
        },
      },
    };

    await TestBed.configureTestingModule({
      providers: [
        ReaderFeatureStore,
        {
          provide: NovelsApiService,
          useValue: {
            getChapterByAddress: async () => chapter,
          },
        },
      ],
    }).compileComponents();

    const store = TestBed.inject(ReaderFeatureStore);
    await store.loadChapter('n1', { volumeNumber: 1, chapterNumber: 1, chapterSubNumber: 0 });

    expect(store.activeChapter()?.id).toBe('c1');
    expect(store.hasNext()).toBe(true);
  });
});

