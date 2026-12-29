import {
    Component,
    computed,
    createEnvironmentInjector,
    effect,
    EnvironmentInjector,
    isSignal,
    Signal,
    signal,
    WritableSignal,
} from '@angular/core';
import { toObservable } from '@angular/core/rxjs-interop';
import { TestBed } from '@angular/core/testing';
import { UndoExtension } from '@mini-rx/common';
import { createDeepSignal } from '../deep-signal';
import { ComponentStore, createComponentStore } from '../component-store';
import { createFeatureStore, FeatureStore } from '../feature-store';

interface TodoState {
    todos: string[];
    name: string;
    length: number;
    filter: { query: string; isDone: boolean };
    user?: { id: number };
    selected: { id: number } | undefined;
}

const initialState: TodoState = {
    todos: ['a'],
    name: 'todos',
    length: 1,
    filter: { query: 'q', isDone: false },
    selected: undefined,
};

describe('createDeepSignal', () => {
    it('should create nested signals', () => {
        const deep = createDeepSignal(signal(initialState));

        expect(isSignal(deep)).toBe(true);
        expect(deep()).toBe(initialState);
        expect(isSignal(deep.filter)).toBe(true);
        expect(deep.filter()).toBe(initialState.filter);
        expect(isSignal(deep.filter.query)).toBe(true);
        expect(deep.filter.query()).toBe('q');
    });

    it('should have the correct types', () => {
        const deep = createDeepSignal(signal(initialState));

        const query: Signal<string> = deep.filter.query;
        const todos: Signal<string[]> = deep.todos;
        const filter: Signal<{ query: string; isDone: boolean }> = deep.filter;
        expect([query(), todos(), filter()]).toEqual(['q', ['a'], initialState.filter]);

        // @ts-expect-error Wrong type
        const wrongType: Signal<number> = deep.filter.query;
        // @ts-expect-error Unknown key
        expect(deep.unknown).toBe(undefined);
        // @ts-expect-error Optional key: there is no Signal if the property is missing
        expect(() => deep.user()).toThrow();
        expect(wrongType).toBe(deep.filter.query);
    });

    it('should support keys which are also properties of a function', () => {
        const deep = createDeepSignal(signal(initialState));

        expect(deep.name()).toBe('todos');
        expect(deep.length()).toBe(1);
    });

    it('should return the same nested signal every time', () => {
        const state = signal(initialState);
        const deep = createDeepSignal(state);
        const query = deep.filter.query;

        expect(deep.filter.query).toBe(query);
        state.set({ ...initialState, filter: { query: 'new', isDone: true } });
        expect(deep.filter.query).toBe(query);
        expect(query()).toBe('new');
    });

    it('should not modify or expose the writable source signal', () => {
        const state = signal(initialState);
        const deep = createDeepSignal(state);
        deep.filter();

        expect(Object.hasOwn(state, 'filter')).toBe(false);
        expect((deep as unknown as WritableSignal<TodoState>).set).toBe(undefined);
        expect((deep as unknown as WritableSignal<TodoState>).update).toBe(undefined);
    });

    it('should only notify when the used property changes', () => {
        const state = signal(initialState);
        const deep = createDeepSignal(state);
        const spy = jest.fn();
        const query = computed(() => {
            spy();
            return deep.filter.query();
        });

        query();
        state.update((v) => ({ ...v, todos: ['b'] }));
        state.update((v) => ({ ...v, filter: { ...v.filter, isDone: true } }));
        query();
        expect(spy).toHaveBeenCalledTimes(1);

        state.update((v) => ({ ...v, filter: { ...v.filter, query: 'new' } }));
        expect(query()).toBe('new');
        expect(spy).toHaveBeenCalledTimes(2);
    });

    it('should support optional properties which are added and removed', () => {
        const state = signal(initialState);
        const deep = createDeepSignal(state);
        const userId = computed(() => deep.user?.()?.id);

        expect('user' in deep).toBe(false);
        expect(userId()).toBe(undefined);

        state.set({ ...initialState, user: { id: 1 } });
        expect('user' in deep).toBe(true);
        expect(userId()).toBe(1);

        state.set({ ...initialState, user: { id: 2 } });
        expect(userId()).toBe(2);

        state.set(initialState);
        expect(userId()).toBe(undefined);
        expect('user' in deep).toBe(false);
        expect(deep.user).toBe(undefined);

        state.set({ ...initialState, user: { id: 3 } });
        expect(userId()).toBe(3);
    });

    it('should support objects which can be undefined', () => {
        const state = signal(initialState);
        const deep = createDeepSignal(state);
        const id = computed(() => ('id' in deep.selected ? deep.selected.id() : 'none'));

        expect(deep.selected()).toBe(undefined);
        expect(id()).toBe('none');

        state.set({ ...initialState, selected: { id: 1 } });
        expect(id()).toBe(1);

        state.set({ ...initialState, selected: undefined });
        expect(id()).toBe('none');

        state.set({ ...initialState, selected: { id: 2 } });
        expect(id()).toBe(2);
    });

    it('should return undefined if there is no value anymore', () => {
        const state = signal<TodoState>(initialState);
        const deep = createDeepSignal(state);
        const query = computed(() => deep.filter.query());
        expect(query()).toBe('q');

        state.set(undefined as unknown as TodoState);
        expect(query()).toBe(undefined);
        expect(deep.filter.query()).toBe(undefined);
    });

    it('should create nested signals for class instances', () => {
        class User {
            constructor(readonly firstName: string) {}
            get upperCase() {
                return this.firstName.toUpperCase();
            }
        }
        const deep = createDeepSignal(signal({ user: new User('Bruce') }));

        expect(deep.user.firstName()).toBe('Bruce');
        expect(deep.user.upperCase()).toBe('BRUCE');
    });

    it.each([
        ['array', [1]],
        ['Map', new Map()],
        ['Set', new Set()],
        ['Date', new Date()],
        ['Promise', Promise.resolve()],
        ['RegExp', /a/],
        ['function', () => 1],
        ['null', null],
        ['string', 'abc'],
    ])('should not create nested signals for: %s', (_, value) => {
        const deep = createDeepSignal(signal({ value }));

        expect(isSignal(deep.value)).toBe(true);
        expect(deep.value()).toBe(value);
        ['length', 'size', 'getTime', 'then', 'source'].forEach((key) => {
            expect(isSignal((deep.value as any)[key])).toBe(false);
        });
    });

    it('should be convertible to a string', () => {
        const deep = createDeepSignal(signal(initialState));

        expect(() => `${deep} ${deep.filter}`).not.toThrow();
    });
});

describe('signalState', () => {
    class TodoFeatureStore extends FeatureStore<TodoState> {
        // Use `signalState` in a field initializer
        query: Signal<string> = this.signalState.filter.query;
        filtered = computed(() =>
            this.signalState.todos().filter((todo) => todo.includes(this.query()))
        );

        constructor() {
            super('todo', initialState);
        }
    }

    class TodoComponentStore extends ComponentStore<TodoState> {
        query: Signal<string> = this.signalState.filter.query;
        filtered = computed(() =>
            this.signalState.todos().filter((todo) => todo.includes(this.query()))
        );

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

        it('should read state', () => {
            const store = setup();

            expect(store.signalState()).toEqual(initialState);
            expect(store.signalState()).toBe(store.state);
            expect(store.query()).toBe('q');

            store.setState({ todos: ['q1', 'z'] });
            expect(store.filtered()).toEqual(['q1']);
            store.setState({ filter: { query: 'z', isDone: false } });
            expect(store.filtered()).toEqual(['z']);
        });

        it('should not be writable', () => {
            expect((setup().signalState as any).set).toBe(undefined);
        });

        it('should update the template', () => {
            @Component({
                standalone: true,
                template: `
                    {{ store.signalState.filter.query() }}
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
                effect(() => effectSpy(store.signalState.filter.query()));
                toObservable(store.signalState.filter.query).subscribe(observableSpy);
                store.connect({ name: store.signalState.filter.query });
            });
            TestBed.flushEffects();
            store.setState({ todos: [] });
            TestBed.flushEffects();
            store.setState({ filter: { query: 'x', isDone: false } });
            TestBed.flushEffects();

            expect(effectSpy.mock.calls).toEqual([['q'], ['x']]);
            expect(observableSpy.mock.calls).toEqual([['q'], ['x']]);
            expect(store.signalState.name()).toBe('x');
        });
    });

    it('should be available with the creation functions', () => {
        TestBed.runInInjectionContext(() => {
            const fs = createFeatureStore('todo', initialState);
            const cs = createComponentStore(initialState);
            const query: string = fs.signalState.filter.query();
            expect(query).toBe('q');
            expect(cs.signalState.filter.query()).toBe('q');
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
        expect(store.signalState.filter.query()).toBe('q');

        injector.destroy();
        expect(store.signalState()).toBe(undefined);
        expect(store.query()).toBe(undefined);
        expect(store.signalState.filter.query()).toBe(undefined);
    });
});
