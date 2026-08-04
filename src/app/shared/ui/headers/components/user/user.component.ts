import { Component, EventEmitter, Input, Output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { RouterModule } from '@angular/router';
import { AuthUser } from '@/app/core/api/models/user.models';
import { routes } from '@/app/core/constants/routes.constant';

@Component({
    selector: 'app-user',
    templateUrl: './user.component.html',
    styleUrls: ['./user.component.scss'],
    standalone: true,
    imports: [MatButtonModule, MatIconModule, MatMenuModule, RouterModule],
})
export class UserComponent {
    @Input() user?: AuthUser | null;
    @Output() signOut: EventEmitter<void> = new EventEmitter<void>();
    public routes: typeof routes = routes;
    public flatlogicEmail: string = 'https://flatlogic.com';

    public signOutEmit(): void {
        this.signOut.emit();
    }

    firstUserLetter() {
        // return (this.user?.firstName || this.user?.email || 'P')[0].toUpperCase();
        return 'P';
    }

    avatar() {
        // return this.user && this.user.avatar && this.user.avatar.length
        //     ? this.user.avatar[0].publicUrl
        //     : './assets/profile.png';
        return '/profile.png';
    }
}
