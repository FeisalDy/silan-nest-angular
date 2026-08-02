import {
    booleanAttribute,
    ComponentRef,
    Directive,
    ElementRef,
    Renderer2,
    ViewContainerRef,
    effect,
    inject,
    input,
} from '@angular/core';
import { MatButton } from '@angular/material/button';
import { MatProgressSpinner } from '@angular/material/progress-spinner';

@Directive({
    selector: '[appLoadingButton]',
})
export class LoadingButtonDirective {
    readonly loading = input(false);
    readonly disabled = input(false, { transform: booleanAttribute });

    private readonly host = inject<ElementRef<HTMLButtonElement>>(ElementRef);
    private readonly renderer = inject(Renderer2);
    private readonly viewContainerRef = inject(ViewContainerRef);
    private readonly button = inject(MatButton);

    private spinnerRef?: ComponentRef<MatProgressSpinner>;

    constructor() {
        effect(() => {
            if (this.loading()) {
                this.showLoading();
            } else {
                this.hideLoading();
            }
        });

        effect(() => {
            if (!this.loading()) {
                this.button.disabled = this.disabled();
            }
        });
    }

    private showLoading(): void {
        this.button.disabled = true;

        this.renderer.addClass(this.host.nativeElement, 'mdc-button-loading');

        if (this.spinnerRef) {
            return;
        }

        this.spinnerRef = this.viewContainerRef.createComponent(MatProgressSpinner);

        this.spinnerRef.setInput('diameter', 16);
        this.spinnerRef.setInput('mode', 'indeterminate');

        this.renderer.appendChild(this.host.nativeElement, this.spinnerRef.location.nativeElement);
    }

    private hideLoading(): void {
        this.renderer.removeClass(this.host.nativeElement, 'mdc-button-loading');

        this.button.disabled = this.disabled();

        this.spinnerRef?.destroy();
        this.spinnerRef = undefined;
    }
}
