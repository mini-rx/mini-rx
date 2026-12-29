import { Component, model } from '@angular/core';
import { debounce, form, FormField, FormRoot } from '@angular/forms/signals';
import { TodoFilter } from '../../models/todo-filter';

@Component({
    selector: 'app-filter',
    templateUrl: './todo-filter.component.html',
    imports: [FormField, FormRoot],
})
export class TodoFilterComponent {
    readonly filter = model.required<TodoFilter>();

    readonly filterForm = form(this.filter, (path) => debounce(path.search, 350));
}
