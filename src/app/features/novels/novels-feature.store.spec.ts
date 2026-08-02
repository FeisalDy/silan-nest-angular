import { TestBed } from '@angular/core/testing';

import { ChapterDto } from '../../core/api/models/chapter.models';
import { NovelDto } from '../../core/api/models/novel.models';
import { NovelsApiService } from '../../core/api/services/novels-api.service';
import { NovelsFeatureStore } from './novels-feature.store';

describe('NovelsFeatureStore', () => {
    it('loads browse results and updates backend pagination meta', async () => {
        const novels: NovelDto[] = [
            {
                id: 'n1',
                title: 'Silan Novel',
                slug: 'silan-novel',
                synopsis: 'Synopsis',
                coverUrl: null,
                status: 'completed',
                languageCode: 'en',
                createdAt: '2026-01-01T00:00:00.000Z',
            },
        ];

        await TestBed.configureTestingModule({
            providers: [
                NovelsFeatureStore,
                {
                    provide: NovelsApiService,
                    useValue: {
                        findAll: async () => ({
                            data: novels,
                            meta: {
                                page: 1,
                                take: 10,
                                itemCount: 1,
                                pageCount: 1,
                                hasPreviousPage: false,
                                hasNextPage: false,
                            },
                        }),
                        findOne: async () => novels[0],
                        findChaptersByNovelId: async () => ({
                            data: [] as ChapterDto[],
                            meta: {
                                page: 1,
                                take: 10,
                                itemCount: 0,
                                pageCount: 1,
                                hasPreviousPage: false,
                                hasNextPage: false,
                            },
                        }),
                    },
                },
            ],
        }).compileComponents();

        const store = TestBed.inject(NovelsFeatureStore);
        await store.loadBrowse();

        expect(store.browseItems()).toEqual(novels);
        expect(store.browseMeta().itemCount).toBe(1);
    });
});
