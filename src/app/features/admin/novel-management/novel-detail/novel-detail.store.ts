import { NovelDto } from '@/app/core/api/models/novel.models';
import { NovelsApiService } from '@/app/core/api/services/novels-api.service';
import { HttpErrorResponse } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { finalize } from 'rxjs/internal/operators/finalize';

@Injectable()
export class NovelDetailStore {
    readonly #novelApiService = inject(NovelsApiService);

    readonly #novel = signal<NovelDto | null>(null);
    readonly #loading = signal(false);
    readonly #error = signal<HttpErrorResponse | null>(null);

    readonly novel = this.#novel.asReadonly();
    readonly loading = this.#loading.asReadonly();
    readonly error = this.#error.asReadonly();

    getNovel(id: string) {
        this.#loading.set(true);
        this.#error.set(null);

        this.#novelApiService
            .getByIdOrSlug(id)
            .pipe(finalize(() => this.#loading.set(false)))
            .subscribe({
                next: (novel) => this.#novel.set(novel),
                error: (error: HttpErrorResponse) => this.#error.set(error),
            });
    }
}
