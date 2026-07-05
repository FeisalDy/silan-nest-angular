// import { TestBed } from '@angular/core/testing';

// import { ChapterDto } from '../../../core/api/models/chapter.models';
// import { NovelsApiService } from '../../../core/api/services/novels-api.service';
// import { ReaderFeatureStore } from './reader-feature.store';

// describe('ReaderFeatureStore', () => {
//     it('loads chapter and exposes next navigation', async () => {
//         const chapter: ChapterDto = {
//             id: 'c1',
//             novelId: 'n1',
//             volumeNumber: 1,
//             chapterNumber: 1,
//             chapterSubNumber: 0,
//             languageCode: 'en',
//             title: 'Chapter 1',
//             content: 'Chapter content',
//             createdAt: '2026-01-01T00:00:00.000Z',
//             navigation: {
//                 prev: null,
//                 next: {
//                     volumeNumber: 1,
//                     chapterNumber: 2,
//                     chapterSubNumber: 0,
//                 },
//             },
//         };

//         await TestBed.configureTestingModule({
//             providers: [
//                 ReaderFeatureStore,
//                 {
//                     provide: NovelsApiService,
//                     useValue: {
//                         getChapterByAddress: async () => chapter,
//                     },
//                 },
//             ],
//         }).compileComponents();

//         const store = TestBed.inject(ReaderFeatureStore);
//         await store.loadChapter('n1', { volumeNumber: 1, chapterNumber: 1, chapterSubNumber: 0 });

//         expect(store.activeChapter()?.id).toBe('c1');
//         expect(store.hasNext()).toBe(true);
//     });
// });
// const chapter = buildChapter();

// await TestBed.configureTestingModule({
//     providers: [
//         ReaderFeatureStore,
//         {
//             provide: NovelsApiService,
//             useValue: {
//                 getChapterByAddress: async () => chapter,
//             },
//         },
//     ],
// }).compileComponents();

// const store = TestBed.inject(ReaderFeatureStore);
// await store.loadChapter('n1', { volumeNumber: 1, chapterNumber: 1, chapterSubNumber: 0 });

// expect(store.activeChapter()?.id).toBe('c1');
// expect(store.hasNext()).toBe(true);
//   });

// it('hydrates reader preferences from localStorage', async () => {
//     localStorage.setItem(
//         'silan.reader.preferences.v1',
//         JSON.stringify({
//             fontSize: 24,
//             lineHeight: 2.1,
//             theme: 'dark',
//             settingsOpen: true,
//         }),
//     );

//     await TestBed.configureTestingModule({
//         providers: [
//             ReaderFeatureStore,
//             {
//                 provide: NovelsApiService,
//                 useValue: {
//                     getChapterByAddress: async () => buildChapter(),
//                 },
//             },
//         ],
//     }).compileComponents();

//     const store = TestBed.inject(ReaderFeatureStore);

//     expect(store.fontSize()).toBe(24);
//     expect(store.lineHeight()).toBe(2.1);
//     expect(store.activeTheme()).toBe('dark');
//     expect(store.settingsOpen()).toBe(true);
// });

// it('persists reader preferences when values change and reset', async () => {
//     await TestBed.configureTestingModule({
//         providers: [
//             ReaderFeatureStore,
//             {
//                 provide: NovelsApiService,
//                 useValue: {
//                     getChapterByAddress: async () => buildChapter(),
//                 },
//             },
//         ],
//     }).compileComponents();

//     const store = TestBed.inject(ReaderFeatureStore);

//     store.setTheme('light');
//     store.changeFontSize(100);
//     store.changeLineHeight(-10);
//     store.toggleSettings();

//     expect(readStoredPreferences()).toEqual({
//         fontSize: 32,
//         lineHeight: 1.2,
//         theme: 'light',
//         settingsOpen: true,
//     });

//     store.resetReadingPreferences();

//     expect(readStoredPreferences()).toEqual({
//         fontSize: 20,
//         lineHeight: 1.8,
//         theme: 'sepia',
//         settingsOpen: true,
//     });
// });
// });

// function readStoredPreferences(): unknown {
//     const raw = localStorage.getItem('silan.reader.preferences.v1');
//     return raw ? JSON.parse(raw) : null;
// }

// function buildChapter(): ChapterDto {
//     return {
//         id: 'c1',
//         novelId: 'n1',
//         volumeNumber: 1,
//         chapterNumber: 1,
//         chapterSubNumber: 0,
//         languageCode: 'en',
//         title: 'Chapter 1',
//         content: 'Chapter content',
//         createdAt: '2026-01-01T00:00:00.000Z',
//         navigation: {
//             prev: null,
//             next: {
//                 volumeNumber: 1,
//                 chapterNumber: 2,
//                 chapterSubNumber: 0,
//             },
//         },
//     };
// }
