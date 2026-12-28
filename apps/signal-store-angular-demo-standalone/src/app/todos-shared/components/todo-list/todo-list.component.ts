import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { Todo } from '../../models/todo';

@Component({
    selector: 'app-todo-list',
    templateUrl: './todo-list.component.html',
    styleUrls: ['./todo-list.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TodoListComponent {
    readonly todos = input<Todo[]>([]);

    readonly selectedTodo = input<Todo>();

    readonly selectTodo = output<Todo>();
}
