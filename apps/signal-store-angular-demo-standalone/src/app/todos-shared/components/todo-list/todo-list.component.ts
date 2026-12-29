import { Component, input, output } from '@angular/core';
import { Todo } from '../../models/todo';

@Component({
    selector: 'app-todo-list',
    templateUrl: './todo-list.component.html',
})
export class TodoListComponent {
    readonly todos = input<Todo[]>([]);

    readonly selectedTodo = input<Todo>();

    readonly selectTodo = output<Todo>();
}
