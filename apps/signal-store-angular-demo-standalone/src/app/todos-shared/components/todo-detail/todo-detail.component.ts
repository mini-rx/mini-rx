import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { Todo } from '../../models/todo';
import { FormsModule, NgForm } from '@angular/forms';

@Component({
    imports: [FormsModule],
    selector: 'app-todo-detail',
    templateUrl: './todo-detail.component.html',
    styleUrls: ['./todo-detail.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TodoDetailComponent {
    readonly todo = input.required<Todo>();

    readonly create = output<Todo>();

    readonly update = output<Todo>();

    readonly delete = output<Todo>();

    readonly closed = output<void>();

    submit(form: NgForm) {
        const todo: Todo = { ...this.todo(), ...form.value };
        if (todo.id) {
            this.update.emit(todo);
        } else {
            this.create.emit(todo);
        }
    }
}
