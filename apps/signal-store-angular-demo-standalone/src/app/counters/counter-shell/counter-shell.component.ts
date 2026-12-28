import { Component } from '@angular/core';
import { CounterComponent } from '../counter/counter.component';

@Component({
    templateUrl: './counter-shell.component.html',
    imports: [CounterComponent],
})
export class CounterShellComponent {}
