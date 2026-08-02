export interface ChapterNavigationPointDto {
    volumeNumber: number;
    chapterNumber: number;
    chapterSubNumber: number;
}

export interface ChapterAddress {
    volumeNumber: number;
    chapterNumber: number;
    chapterSubNumber?: number;
}

export interface ChapterNavigationDto {
    prev: ChapterNavigationPointDto | null;
    next: ChapterNavigationPointDto | null;
}

export interface ChapterDto {
    id: string;
    novelId: string;
    chapterNumber: number;
    chapterSubNumber: number;
    volumeNumber: number;
    languageCode: string;
    title: string | null;
    content: string;
    navigation?: ChapterNavigationDto;
    createdAt: string;
}

export interface ChapterListResponse {
    data: ChapterDto[];
    meta: {
        page: number;
        take: number;
        itemCount: number;
        pageCount: number;
        hasPreviousPage: boolean;
        hasNextPage: boolean;
    };
}
