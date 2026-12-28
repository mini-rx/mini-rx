import { ChangeDetectionStrategy, Component, effect, input, output } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { TodoFilter } from '../../models/todo-filter';
import { debounceTime } from 'rxjs/operators';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
    selector: 'app-filter',
    templateUrl: './todo-filter.component.html',
    styleUrls: ['./todo-filter.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [ReactiveFormsModule],
})
export class TodoFilterComponent {
    readonly filter = input.required<TodoFilter>();
    readonly filterUpdate = output<TodoFilter>();

    readonly formGroup = new FormGroup({
        search: new FormControl('', { nonNullable: true }),
        category: new FormGroup({
            isBusiness: new FormControl(false, { nonNullable: true }),
            isPrivate: new FormControl(false, { nonNullable: true }),
        }),
    });

    constructor() {
        effect(() => this.formGroup.setValue(this.filter(), { emitEvent: false }));

        const { search, category } = this.formGroup.controls;
        search.valueChanges.pipe(debounceTime(350), takeUntilDestroyed()).subscribe(() => {
            this.filterUpdate.emit(this.formGroup.getRawValue());
        });
        category.valueChanges.pipe(takeUntilDestroyed()).subscribe(() => {
            this.filterUpdate.emit(this.formGroup.getRawValue());
        });
    }
}
