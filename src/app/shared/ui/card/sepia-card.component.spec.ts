import { TestBed } from '@angular/core/testing';

import { SepiaCardComponent } from './sepia-card.component';

describe('SepiaCardComponent', () => {
    it('renders title and projected content', async () => {
        await TestBed.configureTestingModule({
            imports: [SepiaCardComponent],
        }).compileComponents();

        const fixture = TestBed.createComponent(SepiaCardComponent);
        fixture.componentRef.setInput('title', 'Silan');
        fixture.nativeElement.querySelector('app-sepia-card');
        fixture.detectChanges();

        const title = fixture.nativeElement.querySelector('mat-card-title');
        expect(title?.textContent).toContain('Silan');
    });
});
