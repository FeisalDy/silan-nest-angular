export interface AuthorDto {
    id: string;
    name: string;
    photoUrl: string | null;
    biography: string | null;
}

export interface NovelDto {
    id: string;
    title: string;
    slug: string;
    synopsis: string;
    coverUrl: string | null;
    status: string;
    languageCode: string;
    author?: AuthorDto | null;
    aliases?: string[];
    createdAt: string;
}

export interface NovelListQuery {
    order?: 'ASC' | 'DESC';
    q?: string;
    page?: number;
    take?: number;
}

export interface PaginationMeta {
    page: number;
    take: number;
    itemCount: number;
    pageCount: number;
    hasPreviousPage: boolean;
    hasNextPage: boolean;
}

export interface NovelListResponse {
    data: NovelDto[];
    meta: PaginationMeta;
}

export type ImportJobState = 'queued' | 'processing' | 'failed' | 'completed' | 'unknown';

export interface ImportJobStatusDto {
    jobId: string;
    status: ImportJobState;
    progress: number;
    message?: string;
    updatedAt?: string;
}

export type ImportParserSource = 'source-a' | 'source-b';

export interface ImportNovelResponse {
    jobId?: string;
    message?: string;
}
