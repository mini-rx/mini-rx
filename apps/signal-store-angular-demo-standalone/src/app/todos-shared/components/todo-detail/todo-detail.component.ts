import { ChangeDetectionStrategy, Component, input, linkedSignal, output } from '@angular/core';
import { Todo } from '../../models/todo';
import { form, FormField, FormRoot, required } from '@angular/forms/signals';

@Component({
    imports: [FormField, FormRoot],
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

    private readonly formModel = linkedSignal(() => {
        const { title, isDone, isPrivate, isBusiness } = this.todo();
        // Signal Forms do not create fields for `undefined` values
        return {
            title,
            isDone,
            isPrivate: isPrivate ?? false,
            isBusiness: isBusiness ?? false,
        };
    });

    readonly todoForm = form(this.formModel, (path) => required(path.title), {
        submission: { action: async () => this.save() },
    });

    private save() {
        const todo: Todo = { ...this.todo(), ...this.formModel() };
        if (todo.id) {
            this.update.emit(todo);
        } else {
            this.create.emit(todo);
        }
    }
}
