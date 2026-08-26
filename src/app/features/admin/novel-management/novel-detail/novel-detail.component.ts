import { Component, effect, inject, input } from '@angular/core';
import { NovelDetailStore } from './novel-detail.store';
import { ActivatedRoute } from '@angular/router';
import { NgOptimizedImage } from '@angular/common';
import { ImageFallback } from '@/app/shared/constants/image.constant';
@Component({
    selector: 'app-novel-detail',
    imports: [NgOptimizedImage],
    templateUrl: './novel-detail.component.html',
    styleUrl: './novel-detail.component.scss',
    providers: [NovelDetailStore],
})
export class NovelDetailComponent {
    imageFallback = ImageFallback;
    store = inject(NovelDetailStore);

    readonly id = input.required<string>();

    constructor() {
        effect(() => {
            this.store.getNovel(this.id());
        });
    }
}
