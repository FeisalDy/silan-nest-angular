import { NgTemplateOutlet } from '@angular/common';
import {
    Component,
    contentChild,
    contentChildren,
    Directive,
    inject,
    input,
    TemplateRef,
} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

@Directive({
    selector: '[ngmDevBlockUiBreadcrumbItem]',
})
export class BreadcrumbItemDirective {
    public templateRef = inject(TemplateRef);
}

@Directive({
    selector: '[ngmDevBlockUiBreadcrumbSeparator]',
})
export class BreadcrumbSeparatorDirective {
    public templateRef = inject(TemplateRef);
}

@Component({
    selector: 'app-breadcrumb-hybrid',
    imports: [MatButtonModule, MatIconModule, NgTemplateOutlet],
    templateUrl: './breadcrumb-hybrid.component.html',
    styleUrl: './breadcrumb-hybrid.component.scss',
})
export class BreadcrumbHybridComponent {
    ariaLabel = input<string>('breadcrumbs', { alias: 'aria-label' });

    items = contentChildren<BreadcrumbItemDirective>(BreadcrumbItemDirective);
    separatorTemplateRef = contentChild<BreadcrumbSeparatorDirective>(BreadcrumbSeparatorDirective);
}
