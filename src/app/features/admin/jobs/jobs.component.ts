import { Component } from '@angular/core';
import { JobsStore } from './jobs.store';
import { RouterModule } from "@angular/router";

@Component({
    selector: 'app-jobs',
    imports: [RouterModule],
    templateUrl: './jobs.component.html',
    styleUrl: './jobs.component.scss',
    providers: [JobsStore],
})
export class JobsComponent {}
