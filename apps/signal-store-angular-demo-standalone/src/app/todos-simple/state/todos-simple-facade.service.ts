import { inject, Injectable, Signal } from '@angular/core';
import { Todo } from '../../todos-shared/models/todo';
import { TodoFilter } from '../../todos-shared/models/todo-filter';
import { TodosApiService } from '../../todos-shared/services/todos-api.service';
import { FeatureStore } from '@mini-rx/signal-store';

// STATE INTERFACE
interface TodosState {
    todos: Todo[];
    filter: TodoFilter;
    selectedTodo: Todo | undefined;
}

// INITIAL STATE
const initialState: TodosState = {
    todos: [],
    selectedTodo: undefined,
    filter: {
        search: '',
        category: {
            isBusiness: false,
            isPrivate: false,
        },
    },
};

@Injectable({
    providedIn: 'root',
})
export class TodosSimpleFacade extends FeatureStore<TodosState> {
    private apiService = inject(TodosApiService);

    // STATE SIGNALS
    todosDone: Signal<Todo[]> = this.selectSignals(({ todos, filter }) =>
        filterTodos(todos(), filter()).filter((todo) => todo.isDone)
    );
    todosNotDone: Signal<Todo[]> = this.selectSignals(({ todos, filter }) =>
        filterTodos(todos(), filter()).filter((todo) => !todo.isDone)
    );
    filter: Signal<TodoFilter> = this.selectSignals('filter');
    selectedTodo: Signal<Todo | undefined> = this.selectSignals('selectedTodo');

    constructor() {
        super('todos-simple', initialState);

        this.load();
    }

    // UPDATE STATE
    selectTodo(todo: Todo) {
        this.setState({ selectedTodo: todo });
    }

    initNewTodo() {
        const newTodo = new Todo();
        this.setState({ selectedTodo: newTodo });
    }

    clearSelectedTodo() {
        this.setState({
            selectedTodo: undefined,
        });
    }

    updateFilter(filter: TodoFilter) {
        this.setState((state) => ({
            filter: {
                ...state.filter,
                ...filter,
            },
        }));
    }

    // API CALLS
    load(): void {
        this.apiService.getTodos().subscribe((todos) => this.setState({ todos }));
    }

    create(todo: Todo): void {
        this.apiService.createTodo(todo).subscribe((createdTodo) =>
            this.setState((state) => ({
                todos: [...state.todos, createdTodo],
                selectedTodo: createdTodo,
            }))
        );
    }

    updateTodo(todo: Todo): void {
        this.apiService.updateTodo(todo).subscribe((updatedTodo) =>
            this.setState((state) => ({
                todos: updateTodoInList(state.todos, updatedTodo),
            }))
        );
    }

    delete(todo: Todo): void {
        this.apiService.deleteTodo(todo).subscribe(() =>
            this.setState((state) => ({
                selectedTodo: undefined,
                todos: state.todos.filter((item) => item.id !== todo.id),
            }))
        );
    }
}

function updateTodoInList(todos: Todo[], updatedTodo: Todo): Todo[] {
    return todos.map((item) =>
        item.id === updatedTodo.id
            ? {
                  ...item,
                  ...updatedTodo,
              }
            : item
    );
}

function filterTodos(todos: Todo[], filter: TodoFilter) {
    return todos.filter((item) => {
        return (
            item.title.toUpperCase().indexOf(filter.search.toUpperCase()) > -1 &&
            (filter.category.isBusiness ? item.isBusiness : true) &&
            (filter.category.isPrivate ? item.isPrivate : true)
        );
    });
}
