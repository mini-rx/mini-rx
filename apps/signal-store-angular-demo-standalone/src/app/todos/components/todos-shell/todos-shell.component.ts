import { ChangeDetectionStrategy, Component, inject, Signal } from '@angular/core';
import { Todo } from '../../../todos-shared/models/todo';
import { TodoFilter } from '../../../todos-shared/models/todo-filter';
import { TodosFacade } from '../../state/todos-facade.service';
import { TodoDetailComponent } from '../../../todos-shared/components/todo-detail/todo-detail.component';
import { TodoListComponent } from '../../../todos-shared/components/todo-list/todo-list.component';
import { TodoFilterComponent } from '../../../todos-shared/components/todo-filter/todo-filter.component';

@Component({
    templateUrl: './todos-shell.component.html',
    styleUrls: ['./todos-shell.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [TodoDetailComponent, TodoListComponent, TodoFilterComponent],
})
export class TodosShellComponent {
    todosFacade = inject(TodosFacade);

    todosDone: Signal<Todo[]> = this.todosFacade.todosDone;
    todosNotDone: Signal<Todo[]> = this.todosFacade.todosNotDone;
    readonly selectedTodo = this.todosFacade.selectedTodo;
    filter: Signal<TodoFilter> = this.todosFacade.filter;
}
