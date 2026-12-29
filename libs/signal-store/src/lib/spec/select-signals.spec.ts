import {
    Component,
    computed,
    createEnvironmentInjector,
    effect,
    EnvironmentInjector,
    Signal,
} from '@angular/core';
import { toObservable } from '@angular/core/rxjs-interop';
import { TestBed } from '@angular/core/testing';
import { UndoExtension } from '@mini-rx/common';
import { ComponentStore, createComponentStore } from '../component-store';
import { createFeatureStore, FeatureStore } from '../feature-store';

interface TodoState {
    todos: string[];
    name: string;
    filter: { query: string; isDone: boolean };
    user?: { id: number };
}

const initialState: TodoState = {
    todos: ['q1', 'z'],
    name: 'todos',
    filter: { query: 'q', isDone: false },
};

function filterTodos(todos: string[], query: string): string[] {
    return todos.filter((todo) => todo.includes(query));
}

describe('selectSignals', () => {
    const spy = jest.fn();

    beforeEach(() => spy.mockClear());

    class TodoFeatureStore extends FeatureStore<TodoState> {
        query: Signal<string> = this.selectSignals((state) => state.filter.query());
        filtered: Signal<string[]> = this.selectSignals(({ todos, filter }) => {
            spy();
            return filterTodos(todos(), filter.query());
        });

        constructor() {
            super('todo', initialState);
        }
    }

    class TodoComponentStore extends ComponentStore<TodoState> {
        query: Signal<string> = this.selectSignals((state) => state.filter.query());
        filtered: Signal<string[]> = this.selectSignals(({ todos, filter }) => {
            spy();
            return filterTodos(todos(), filter.query());
        });

        constructor() {
            super(initialState, { extensions: [new UndoExtension()] });
        }
    }

    describe.each([
        ['FeatureStore', () => new TodoFeatureStore()],
        ['ComponentStore', () => new TodoComponentStore()],
    ])('%s', (_, createStore) => {
        const setup = (): TodoFeatureStore | TodoComponentStore =>
            TestBed.runInInjectionContext<TodoFeatureStore | TodoComponentStore>(createStore);

        it('should select state', () => {
            const store = setup();

            expect(store.query()).toBe('q');
            expect(store.filtered()).toEqual(['q1']);

            store.setState({ filter: { query: 'z', isDone: false } });
            expect(store.query()).toBe('z');
            expect(store.filtered()).toEqual(['z']);
        });

        it('should select state with key', () => {
            const store = setup();
            const filter: Signal<{ query: string; isDone: boolean }> =
                store.selectSignals('filter');
            const user: Signal<{ id: number } | undefined> = store.selectSignals('user');
            expect(filter()).toBe(store.state.filter);
            expect(user()).toBe(undefined);

            store.setState({ filter: { query: 'x', isDone: true }, user: { id: 1 } });
            expect(filter()).toEqual({ query: 'x', isDone: true });
            expect(user()).toEqual({ id: 1 });
        });

        it('should select the whole state', () => {
            const store = setup();
            const state = store.selectSignals((state) => state());

            expect(state()).toEqual(initialState);
            expect(state()).toBe(store.state);
        });

        it('should only calculate again when the used state changes', () => {
            const store = setup();
            const result = store.filtered();
            expect(spy).toHaveBeenCalledTimes(1);

            store.setState({ name: 'new name' });
            store.setState({ filter: { query: 'q', isDone: true } });
            expect(store.filtered()).toBe(result);
            expect(spy).toHaveBeenCalledTimes(1);

            store.setState({ todos: ['q2'] });
            expect(store.filtered()).toEqual(['q2']);
            expect(spy).toHaveBeenCalledTimes(2);
        });

        it('should select optional state which is added later', () => {
            const store = setup();
            const userId: Signal<number | undefined> = store.selectSignals(
                (state) => state.user?.()?.id
            );
            expect(userId()).toBe(undefined);

            store.setState({ user: { id: 1 } });
            expect(userId()).toBe(1);
        });

        it('should be combinable with other signals', () => {
            const store = setup();
            const count = store.selectSignals(
                ({ name }) => `${name()}: ${store.filtered().length}`
            );
            const upperCase = computed(() => count().toUpperCase());
            expect(upperCase()).toBe('TODOS: 1');

            store.setState({ todos: ['q1', 'q2'] });
            expect(upperCase()).toBe('TODOS: 2');
        });

        it('should not provide writable state', () => {
            const store = setup();

            expect(store.selectSignals((state) => (state as any).set)()).toBe(undefined);
            expect(store.selectSignals((state) => (state.filter as any).set)()).toBe(undefined);
        });

        it('should have the correct types', () => {
            const store = setup();

            // @ts-expect-error Wrong type
            const wrongType: Signal<number> = store.selectSignals((state) => state.name());
            expect(wrongType()).toBe('todos');
            // @ts-expect-error Wrong type
            const wrongTypeWithKey: Signal<number> = store.selectSignals('name');
            expect(wrongTypeWithKey()).toBe('todos');
            // @ts-expect-error Unknown key
            expect(store.selectSignals('unknown')()).toBe(undefined);
            // @ts-expect-error Unknown key
            expect(store.selectSignals((state) => state.unknown)()).toBe(undefined);
        });

        it('should update the template', () => {
            @Component({
                standalone: true,
                template: `
                    {{ store.query() }}
                `,
            })
            class TestComponent {
                store = createStore();
            }
            const fixture = TestBed.createComponent(TestComponent);
            fixture.detectChanges();
            expect(fixture.nativeElement.textContent.trim()).toBe('q');

            fixture.componentInstance.store.setState({ filter: { query: 'x', isDone: false } });
            fixture.detectChanges();
            expect(fixture.nativeElement.textContent.trim()).toBe('x');
        });

        it('should work with `effect`, `toObservable` and `connect`', () => {
            const store = setup();
            const effectSpy = jest.fn();
            const observableSpy = jest.fn();
            TestBed.runInInjectionContext(() => {
                effect(() => effectSpy(store.query()));
                toObservable(store.query).subscribe(observableSpy);
                store.connect({ name: store.query });
            });
            TestBed.flushEffects();
            store.setState({ todos: [] });
            TestBed.flushEffects();
            store.setState({ filter: { query: 'x', isDone: false } });
            TestBed.flushEffects();

            expect(effectSpy.mock.calls).toEqual([['q'], ['x']]);
            expect(observableSpy.mock.calls).toEqual([['q'], ['x']]);
            expect(store.state.name).toBe('x');
        });
    });

    it('should be available with the creation functions', () => {
        TestBed.runInInjectionContext(() => {
            const { selectSignals } = createFeatureStore('todo', initialState);
            const cs = createComponentStore(initialState);

            const query: Signal<string> = selectSignals(({ filter }) => filter.query());
            expect(query()).toBe('q');
            expect(cs.selectSignals(({ filter }) => filter.query())()).toBe('q');
        });
    });

    it('should reflect undo', () => {
        const store = TestBed.runInInjectionContext(() => new TodoComponentStore());
        const action = store.setState({ filter: { query: 'x', isDone: false } });
        expect(store.query()).toBe('x');

        store.undo(action);
        expect(store.query()).toBe('q');
    });

    it('should return undefined after the FeatureStore was destroyed', () => {
        const injector = createEnvironmentInjector([], TestBed.inject(EnvironmentInjector));
        const store = injector.runInContext(() => new TodoFeatureStore());
        const name = store.selectSignals('name');
        expect(store.query()).toBe('q');
        expect(name()).toBe('todos');

        injector.destroy();
        expect(store.query()).toBe(undefined);
        expect(name()).toBe(undefined);
    });
});
