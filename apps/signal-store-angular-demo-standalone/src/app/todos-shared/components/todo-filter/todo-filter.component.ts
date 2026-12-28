import { ChangeDetectionStrategy, Component, model } from '@angular/core';
import { debounce, form, FormField, FormRoot } from '@angular/forms/signals';
import { TodoFilter } from '../../models/todo-filter';

@Component({
    selector: 'app-filter',
    templateUrl: './todo-filter.component.html',
    styleUrls: ['./todo-filter.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [FormField, FormRoot],
})
export class TodoFilterComponent {
    readonly filter = model.required<TodoFilter>();

    readonly filterForm = form(this.filter, (path) => debounce(path.search, 350));
}
