import { TestBed } from '@angular/core/testing';

import { SepiaButtonComponent } from './sepia-button.component';

describe('SepiaButtonComponent', () => {
    it('renders label text', async () => {
        await TestBed.configureTestingModule({
            imports: [SepiaButtonComponent],
        }).compileComponents();

        const fixture = TestBed.createComponent(SepiaButtonComponent);
        fixture.componentRef.setInput('label', 'Read now');
        fixture.detectChanges();

        const button = fixture.nativeElement.querySelector('button') as HTMLButtonElement;
        expect(button.textContent?.trim()).toBe('Read now');
    });

    it('disables button while loading', async () => {
        await TestBed.configureTestingModule({
            imports: [SepiaButtonComponent],
        }).compileComponents();

        const fixture = TestBed.createComponent(SepiaButtonComponent);
        fixture.componentRef.setInput('label', 'Read now');
        fixture.componentRef.setInput('loading', true);
        fixture.detectChanges();

        const button = fixture.nativeElement.querySelector('button') as HTMLButtonElement;
        expect(button.disabled).toBe(true);
    });
});
