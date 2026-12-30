---
id: ts-action
title: Typed actions and reducers
slug: /ts-action
---
Both `mini-rx-store` and `@mini-rx/signal-store` export these helpers from `@mini-rx/common`.
If you use the helpers shown here from `ts-action` and `ts-action-operators`, switch the imports to your store package.

#### Create actions

```ts title="ts-todo-actions.ts"
import { action, payload, props } from 'mini-rx-store';
import { Todo } from './todo';

export const removeTodo = action('REMOVE_TODO', props<{ id: number }>());
export const addTodo = action('ADD_TODO', payload<Todo>());
export const loadTodos = action('LOAD_TODOS');
export const loadTodosSuccess = action('LOAD_TODOS_SUCCESS', payload<Todo[]>());
export const loadTodosFail = action('LOAD_TODOS_FAIL', payload<Error>());
```

Use `payload<T>()` to store a value under `payload`. Use `props<T>()` to put fields directly on the action.
The `type` field is reserved for the action creator.

#### Dispatch an action

```ts
store.dispatch(addTodo({ id: 1, title: 'Use Redux' }));
store.dispatch(removeTodo({ id: 1 }));
```

#### Reducer

```ts
import { on, reducer } from 'mini-rx-store';
import { addTodo, removeTodo } from './ts-todo-actions';
import { Todo } from './todo';

export interface TodoState {
  todos: Todo[];
}

export const initialState: TodoState = {
  todos: [],
};

export const todoReducer = reducer(
  initialState,
  on(addTodo, (state, {payload}) => ({...state, todos: [...state.todos, payload]})),
  on(removeTodo, (state, { id }) => ({ ...state, todos: state.todos.filter(todo => todo.id !== id) }))
);
```

Pass multiple creators to one handler with `on(first, second, handler)`. The handler receives a union of their actions.
If two handlers register the same type, MiniRx warns and uses the first handler.

#### Effects

`ofType` accepts strings and action creators. Pass only creators to infer the matching actions.
For example, `actions$.pipe(ofType(addTodo), toPayload())` emits `Todo` values. Import `toPayload` from the same store package.

```ts
import { actions$, ofType } from 'mini-rx-store';

import { mergeMap, map, catchError } from 'rxjs/operators';
import { ajax } from 'rxjs/ajax';
import { of } from 'rxjs';

import { Todo } from './todo';

import { loadTodos, loadTodosFail, loadTodosSuccess } from './ts-todo-actions';

const loadEffect = actions$.pipe(
  ofType(loadTodos),
  mergeMap(() =>
    ajax<Todo[]>('https://jsonplaceholder.typicode.com/todos').pipe(
      map(res => loadTodosSuccess(res.response)),
      catchError(err => of(loadTodosFail(err)))
    )
  )
);

// Register the effect
store.effect(loadEffect);

// Trigger the effect
store.dispatch(loadTodos())
```
