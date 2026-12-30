import { of } from 'rxjs';
import { action, payload, props } from './action';
import { ofType } from './of-type';
import { on, reducer } from './reducer';
import { toPayload } from './to-payload';

const reset = action('reset');
const add = action('add', payload<number>());
const set = action('set', props<{ count: number }>());

describe('action creators', () => {
    it('creates plain actions and exposes the literal type', () => {
        const type: 'add' = add.type;
        expect(reset()).toEqual({ type: 'reset' });
        expect(add(0)).toEqual({ type, payload: 0 });
        expect(set({ count: 2 })).toEqual({ type: 'set', count: 2 });
    });

    it('infers state and narrows grouped actions by type', () => {
        const initial = { count: 0 };
        const reduce = reducer(
            initial,
            on(add, set, (state, event) => ({
                count: event.type === 'add' ? state.count + event.payload : event.count,
            })),
            on(reset, () => initial)
        );
        expect(reduce(undefined, { type: 'init' })).toBe(initial);
        expect(reduce(initial, { type: 'unknown' })).toBe(initial);
        expect(reduce(reduce(undefined, set({ count: 2 })), add(3))).toEqual({ count: 5 });
        expect(reduce({ count: 3 }, reset())).toBe(initial);
    });

    it('warns and keeps the first handler for duplicate types', () => {
        const warn = jest.spyOn(console, 'warn').mockImplementation(() => undefined);
        try {
            const reduce = reducer(
                0,
                on(reset, () => 1),
                on(reset, () => 2)
            );
            expect(reduce(undefined, reset())).toBe(1);
            expect(warn).toHaveBeenCalledTimes(1);
        } finally {
            warn.mockRestore();
        }
    });

    it('filters creators and extracts typed payloads', () => {
        const values: number[] = [];
        const actions = of(reset(), add(3), set({ count: 5 }));
        actions.pipe(ofType(add), toPayload()).subscribe((value) => values.push(value));
        actions.pipe(ofType(add, set)).subscribe((event) => {
            values.push(event.type === 'add' ? event.payload : event.count);
        });
        expect(values).toEqual([3, 3, 5]);
        const spy = jest.fn();
        actions.pipe(ofType(reset, 'set')).subscribe(spy);
        expect(spy).toHaveBeenCalledTimes(2);
    });
});

// TypeScript checks these calls without executing them in Jest.
export function checkActionTypes() {
    // @ts-expect-error Empty actions take no arguments.
    reset(1);
    // @ts-expect-error The payload must be numeric.
    add('3');
    // @ts-expect-error Props cannot override the action type.
    set({ count: 1, type: 'reset' });
    const numbers = of(add(1)).pipe(ofType(add), toPayload());
    // @ts-expect-error A number cannot be used as a string.
    numbers.subscribe((value) => value.toUpperCase());
    reducer(
        0,
        // @ts-expect-error The handler must return the initial state's type.
        on(add, (_, event) => event.payload.toString())
    );
}
