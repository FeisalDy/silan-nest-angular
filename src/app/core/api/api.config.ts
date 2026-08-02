import { InjectionToken } from '@angular/core';

export const API_BASE_URL = new InjectionToken<string>('API_BASE_URL');

export function joinApiUrl(baseUrl: string, path: string): string {
    const normalizedPath = path.startsWith('/') ? path.slice(1) : path;
    return new URL(normalizedPath, withTrailingSlash(baseUrl)).toString();
}

function withTrailingSlash(url: string): string {
    return url.endsWith('/') ? url : `${url}/`;
}
