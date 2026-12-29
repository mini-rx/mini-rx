import { computed, isSignal, Signal, signal, WritableSignal } from '@angular/core';
import { createDeepSignal } from '../deep-signal';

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
