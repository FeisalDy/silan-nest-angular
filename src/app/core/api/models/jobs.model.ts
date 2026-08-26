import { JobEntityType, JobStatus, JobType } from '../../constants/jobs.constant';
import { ChapterDto } from './chapter.models';
import { PaginationMeta } from '@/app/shared/models/pagination.model';

export type JobDto = {
    id: string;
    type: JobType;
    status: JobStatus;
    entityType: JobEntityType;
    entityId: string;
    sourceLanguage: string | null;
    targetLanguage: string | null;
    payload: unknown;
    result: unknown;
    errorMessage: string | null;
    attempts: number;
    startedAt: string | null;
    completedAt: string | null;
    failedAt: string | null;
    createdAt: string;
    updatedAt: string;
};

export type JobListQuery = {
    order?: 'ASC' | 'DESC';
    q?: string;
    page?: number;
    take?: number;
    status?: JobStatus;
    type?: JobType;
    entityId?: string;
};

export type JobListResponse = {
    data: JobDto[];
    meta: PaginationMeta;
};

export type ImportNovelRequest = { file: File; formatId?: string; chapterLimit?: number };
export type ImportNovelResponse = { status: JobStatus; jobId: string };
export type PreviewImportNovelRequest = ImportNovelRequest;
export type PreviewImportNovelResponse = {
    parsedNovel: {
        title: string | null;
        author: string | null;
        status: string | null;
        synopsis: string | null;
        chapters: ChapterPreviewDto[];
    };
};

export type ChapterPreviewDto = Omit<
    ChapterDto,
    'id' | 'novelId' | 'createdAt' | 'updatedAt' | 'languageCode'
>;
