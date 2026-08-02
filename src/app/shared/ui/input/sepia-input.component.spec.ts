import { TestBed } from '@angular/core/testing';

import { SepiaInputComponent } from './sepia-input.component';

describe('SepiaInputComponent', () => {
    it('writes value through control value accessor', async () => {
        await TestBed.configureTestingModule({
            imports: [SepiaInputComponent],
        }).compileComponents();

        const fixture = TestBed.createComponent(SepiaInputComponent);
        fixture.componentRef.setInput('label', 'Email');
        fixture.componentInstance.writeValue('reader@silan.app');
        fixture.detectChanges();

        const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
        expect(input.value).toBe('reader@silan.app');
    });
});
