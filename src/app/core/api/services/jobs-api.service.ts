import { inject, Injectable } from '@angular/core';
import { API_BASE_URL } from '../api.config';
import { HttpClient, HttpParams } from '@angular/common/http';
import {
    ImportNovelRequest,
    ImportNovelResponse,
    JobListQuery,
    JobListResponse,
    PreviewImportNovelRequest,
    PreviewImportNovelResponse,
} from '../models/jobs.model';
import { of } from 'rxjs';

@Injectable({
    providedIn: 'root',
})
export class JobsApiService {
    private readonly http = inject(HttpClient);
    private readonly apiBaseUrl = inject(API_BASE_URL);

    /**
     * @deprecated Use `list` instead.
     */
    findAll(query: JobListQuery) {
        return this.http.get<JobListResponse>(`${this.apiBaseUrl}/jobs`, { params: query });
    }

    list(query: JobListQuery) {
        return this.http.get<JobListResponse>(`${this.apiBaseUrl}/jobs`, {
            params: this.#toHttpParams(query),
        });
    }

    importNovel(request: ImportNovelRequest) {
        const formData = new FormData();

        formData.append('file', request.file);

        if (request.formatId) {
            formData.append('formatId', request.formatId);
        }

        if (request.chapterLimit !== undefined) {
            formData.append('chapterLimit', request.chapterLimit.toString());
        }

        return this.http.post<ImportNovelResponse>(
            `${this.apiBaseUrl}/jobs/import-novel`,
            formData,
        );
    }

    previewImportNovel(request: PreviewImportNovelRequest) {
        const formData = new FormData();

        formData.append('file', request.file);

        if (request.formatId) {
            formData.append('formatId', request.formatId);
        }

        if (request.chapterLimit !== undefined) {
            formData.append('chapterLimit', request.chapterLimit.toString());
        }

        return this.http.post<PreviewImportNovelResponse>(
            `${this.apiBaseUrl}/jobs/import-novel/preview`,
            formData,
        );
    }

    getFormatIds() {
        // TODO: Replace with HTTP call when backend is ready.
        return of(['default', 'wuxiaworld', 'novelupdates', 'syosetu', 'webnovel', 'royalroad']);
    }

    #toHttpParams(query?: JobListQuery) {
        let params = new HttpParams();

        if (!query) {
            return params;
        }

        Object.entries(query).forEach(([key, value]) => {
            if (value !== undefined && value !== null) {
                params = params.set(key, String(value));
            }
        });

        return params;
    }
}
