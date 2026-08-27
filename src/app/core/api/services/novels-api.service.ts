import { HttpClient, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { catchError, firstValueFrom, map, throwError } from 'rxjs';

import { API_BASE_URL, joinApiUrl } from '../api.config';
import {
    ChapterAddress,
    ChapterDto,
    ChapterListResponse,
    ChapterNavigationPointDto,
} from '../models/chapter.models';
import {
    ImportNovelResponse,
    ImportJobState,
    ImportJobStatusDto,
    ImportParserSource,
    NovelDto,
    NovelListQuery,
    NovelListResponse,
} from '../models/novel.models';

@Injectable({ providedIn: 'root' })
export class NovelsApiService {
    private readonly http = inject(HttpClient);
    private readonly apiBaseUrl = inject(API_BASE_URL);

    /**
     * @deprecated Use `getByIdOrSlug` instead.
     */
    findOne(identifier: string) {
        return this.getByIdOrSlug(identifier);
    }

    getByIdOrSlug(identifier: string) {
        return this.http
            .get<NovelDto>(joinApiUrl(this.apiBaseUrl, `/novels/${identifier}`))
            .pipe(map((data) => normalizeNovelDto(data, this.apiBaseUrl)));
    }

    /**
     * @deprecated Use `list` instead.
     */
    async findAll(query: NovelListQuery = {}): Promise<NovelListResponse> {
        const params = buildNovelQueryParams(query);
        const response = await firstValueFrom(
            this.http.get<unknown>(joinApiUrl(this.apiBaseUrl, '/novels'), { params }),
        );

        return normalizeNovelListResponse(response, query, this.apiBaseUrl);
    }

    list(query: NovelListQuery = {}) {
        const params = buildNovelQueryParams(query);

        return this.http.get<NovelListResponse>(joinApiUrl(this.apiBaseUrl, '/novels'), { params });
    }

    paginateNovels(query: NovelListQuery = {}) {
        return this.findAll(query);
    }

    delete(id: string) {
        return this.http.delete<void>(joinApiUrl(this.apiBaseUrl, `/novels/${id}`));
    }

    /**
     * @deprecated Use `listChaptersByNovelId` instead.
     */
    async findChaptersByNovelId(
        novelId: string,
        query: NovelListQuery = {},
    ): Promise<ChapterListResponse> {
        const params = buildNovelQueryParams(query);
        const response = await firstValueFrom(
            this.http.get<unknown>(joinApiUrl(this.apiBaseUrl, `/novels/${novelId}/chapters`), {
                params,
            }),
        );

        return normalizeChapterListResponse(response);
    }

    listChaptersByNovelId(novelId: string, query: NovelListQuery = {}) {
        const params = buildNovelQueryParams(query);

        return this.http.get<ChapterListResponse>(
            joinApiUrl(this.apiBaseUrl, `/novels/${novelId}/chapters`),
            { params },
        );
    }

    async getMainChapter(
        novelId: string,
        volumeNumber: number,
        chapterNumber: number,
    ): Promise<ChapterDto> {
        return firstValueFrom(
            this.http.get<ChapterDto>(
                joinApiUrl(
                    this.apiBaseUrl,
                    `/novels/${novelId}/chapters/${volumeNumber}/${chapterNumber}`,
                ),
            ),
        );
    }

    async getSubChapter(
        novelId: string,
        volumeNumber: number,
        chapterNumber: number,
        chapterSubNumber: number,
    ): Promise<ChapterDto> {
        return firstValueFrom(
            this.http.get<ChapterDto>(
                joinApiUrl(
                    this.apiBaseUrl,
                    `/novels/${novelId}/chapters/${volumeNumber}/${chapterNumber}/${chapterSubNumber}`,
                ),
            ),
        );
    }

    getChapterByAddress(novelId: string, chapterAddress: ChapterAddress): Promise<ChapterDto> {
        if (chapterAddress.chapterSubNumber === undefined) {
            return this.getMainChapter(
                novelId,
                chapterAddress.volumeNumber,
                chapterAddress.chapterNumber,
            );
        }

        return this.getSubChapter(
            novelId,
            chapterAddress.volumeNumber,
            chapterAddress.chapterNumber,
            chapterAddress.chapterSubNumber,
        );
    }
}

function buildNovelQueryParams(query: NovelListQuery): HttpParams {
    let params = new HttpParams();

    if (query.order) {
        params = params.set('order', query.order);
    }

    if (query.q) {
        params = params.set('q', query.q);
    }

    if (query.page) {
        params = params.set('page', String(query.page));
    }

    if (query.take) {
        params = params.set('take', String(query.take));
    }

    return params;
}

function normalizeNovelListResponse(
    payload: unknown,
    query: NovelListQuery,
    apiBaseUrl: string,
): NovelListResponse {
    if (Array.isArray(payload)) {
        const data = payload
            .filter(isNovelDto)
            .map((novel) => normalizeNovelDto(novel, apiBaseUrl));
        const page = query.page ?? 1;
        const take = query.take ?? (data.length || 10);

        return {
            data,
            meta: {
                page,
                take,
                itemCount: data.length,
                pageCount: Math.max(1, Math.ceil(data.length / take)),
                hasPreviousPage: page > 1,
                hasNextPage: false,
            },
        };
    }

    if (isObject(payload) && Array.isArray(payload['data'])) {
        const data = payload['data']
            .filter(isNovelDto)
            .map((novel) => normalizeNovelDto(novel, apiBaseUrl));
        const meta = normalizePaginationMeta(payload['meta'], query, data.length);

        return { data, meta };
    }

    return {
        data: [],
        meta: normalizePaginationMeta(undefined, query, 0),
    };
}

function normalizeNovelDto(novel: NovelDto, apiBaseUrl: string): NovelDto {
    return {
        ...novel,
        coverUrl: toUploadFileUrl(novel.coverUrl, apiBaseUrl),
    };
}

function toUploadFileUrl(rawCoverUrl: string | null, apiBaseUrl: string): string | null {
    if (!rawCoverUrl) {
        return null;
    }

    if (isAbsoluteUrl(rawCoverUrl)) {
        return rawCoverUrl;
    }

    if (rawCoverUrl.startsWith('/uploads/') || rawCoverUrl.startsWith('uploads/')) {
        const pathFromUploadsRoot = rawCoverUrl.replace(/^\/?uploads\//, '');
        return buildUploadAssetUrl(apiBaseUrl, pathFromUploadsRoot);
    }

    return buildUploadAssetUrl(apiBaseUrl, rawCoverUrl);
}

function buildUploadAssetUrl(apiBaseUrl: string, uploadPath: string): string {
    const originBaseUrl = `${new URL(apiBaseUrl).origin}/`;
    const normalizedPath = uploadPath.split('/').filter(Boolean).map(encodePathSegment).join('/');

    return new URL(`uploads/${normalizedPath}`, originBaseUrl).toString();
}

function encodePathSegment(segment: string): string {
    try {
        return encodeURIComponent(decodeURIComponent(segment));
    } catch {
        return encodeURIComponent(segment);
    }
}

function isAbsoluteUrl(value: string): boolean {
    return /^[a-z][a-z\d+\-.]*:/i.test(value) || value.startsWith('//');
}

function normalizeChapterListResponse(payload: unknown): ChapterListResponse {
    if (Array.isArray(payload)) {
        const data = payload.filter(isChapterDto);
        const itemCount = data.length;

        return {
            data,
            meta: {
                page: 1,
                take: Math.max(1, itemCount || 10),
                itemCount,
                pageCount: 1,
                hasPreviousPage: false,
                hasNextPage: false,
            },
        };
    }

    if (isObject(payload) && Array.isArray(payload['data'])) {
        const data = payload['data'].filter(isChapterDto);

        return {
            data,
            meta: normalizePaginationMeta(payload['meta'], {}, data.length),
        };
    }

    return {
        data: [],
        meta: normalizePaginationMeta(undefined, {}, 0),
    };
}

function normalizePaginationMeta(
    payload: unknown,
    query: NovelListQuery,
    fallbackTotal: number,
): NovelListResponse['meta'] {
    const page = readNumber(payload, 'page') ?? query.page ?? 1;
    const take = readNumber(payload, 'take') ?? query.take ?? Math.max(1, fallbackTotal || 10);
    const itemCount =
        readNumber(payload, 'itemCount') ?? readNumber(payload, 'total') ?? fallbackTotal;
    const pageCount = readNumber(payload, 'pageCount') ?? Math.max(1, Math.ceil(itemCount / take));
    const hasPreviousPage = readBoolean(payload, 'hasPreviousPage') ?? page > 1;
    const hasNextPage = readBoolean(payload, 'hasNextPage') ?? page < pageCount;

    return { page, take, itemCount, pageCount, hasPreviousPage, hasNextPage };
}

function isNovelDto(value: unknown): value is NovelDto {
    if (!isObject(value)) {
        return false;
    }

    return (
        typeof value['id'] === 'string' &&
        typeof value['title'] === 'string' &&
        typeof value['slug'] === 'string' &&
        typeof value['languageCode'] === 'string'
    );
}

function isChapterDto(value: unknown): value is ChapterDto {
    if (!isObject(value)) {
        return false;
    }

    return (
        typeof value['id'] === 'string' &&
        typeof value['novelId'] === 'string' &&
        typeof value['content'] === 'string' &&
        typeof value['volumeNumber'] === 'number' &&
        typeof value['chapterNumber'] === 'number'
    );
}

function isObject(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null;
}

function readNumber(value: unknown, key: string): number | undefined {
    if (!isObject(value)) {
        return undefined;
    }

    const fieldValue = value[key];
    return typeof fieldValue === 'number' ? fieldValue : undefined;
}

function readBoolean(value: unknown, key: string): boolean | undefined {
    if (!isObject(value)) {
        return undefined;
    }

    const fieldValue = value[key];
    return typeof fieldValue === 'boolean' ? fieldValue : undefined;
}

function normalizeImportJobStatus(payload: unknown, fallbackJobId: string): ImportJobStatusDto {
    if (!isObject(payload)) {
        return {
            jobId: fallbackJobId,
            status: 'unknown',
            progress: 0,
            message: 'Unexpected import status response.',
        };
    }

    const jobId = readString(payload, 'jobId') ?? fallbackJobId;
    const status = normalizeImportJobState(readString(payload, 'status'));
    const rawProgress = readNumber(payload, 'progress') ?? readNumber(payload, 'percent') ?? 0;
    const progress = Math.max(0, Math.min(100, rawProgress));
    const message = readString(payload, 'message') ?? readString(payload, 'error');
    const updatedAt = readString(payload, 'updatedAt') ?? readString(payload, 'createdAt');

    return {
        jobId,
        status,
        progress,
        ...(message ? { message } : {}),
        ...(updatedAt ? { updatedAt } : {}),
    };
}

function normalizeImportJobState(status: string | undefined): ImportJobState {
    const normalized = status?.toLowerCase();

    if (
        normalized === 'queued' ||
        normalized === 'processing' ||
        normalized === 'failed' ||
        normalized === 'completed'
    ) {
        return normalized;
    }

    return 'unknown';
}

function normalizeImportNovelResponse(payload: unknown): ImportNovelResponse {
    if (typeof payload === 'string') {
        return {
            ...(payload ? { message: payload } : {}),
        };
    }

    if (!isObject(payload)) {
        return {};
    }

    const jobId = readString(payload, 'jobId') ?? readString(payload, 'id');
    const message = readString(payload, 'message');

    return {
        ...(jobId ? { jobId } : {}),
        ...(message ? { message } : {}),
    };
}

function readString(value: unknown, key: string): string | undefined {
    if (!isObject(value)) {
        return undefined;
    }

    const fieldValue = value[key];
    return typeof fieldValue === 'string' ? fieldValue : undefined;
}

export function toChapterAddress(point: ChapterNavigationPointDto): ChapterAddress {
    return {
        volumeNumber: point.volumeNumber,
        chapterNumber: point.chapterNumber,
        chapterSubNumber: point.chapterSubNumber,
    };
}
