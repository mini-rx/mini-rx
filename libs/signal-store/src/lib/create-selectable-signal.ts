import { computed, Signal, untracked, WritableSignal } from '@angular/core';
import { isSignalSelector, SignalSelector } from './signal-selector';

type StateSelector<T, R> = (state: T) => R;

function createSelectFn<StateType extends object>(state: Signal<StateType>) {
    function select(): Signal<StateType>;
    function select<R>(mapFn: SignalSelector<StateType, R>): Signal<R>;
    function select<R>(mapFn: StateSelector<StateType, R>): Signal<R>;
    function select<KeyType extends keyof StateType>(key: KeyType): Signal<StateType[KeyType]>;
    function select(mapFnOrKey?: any): Signal<any> {
        if (mapFnOrKey === undefined) {
            return state;
        }

        if (isSignalSelector(mapFnOrKey)) {
            return mapFnOrKey(state);
        }

        if (typeof mapFnOrKey === 'function') {
            return computed(() => mapFnOrKey(state()));
        }

        // The state is undefined after a FeatureStore was destroyed
        return computed(() => (state() as StateType | undefined)?.[mapFnOrKey as keyof StateType]);
    }

    return select;
}

export function createSelectableSignal<StateType extends object>(state: Signal<StateType>) {
    return {
        select: createSelectFn(state),
        get: () => {
            return state();
        },
    };
}

export function createSelectableWritableSignal<StateType extends object>(
    state: WritableSignal<StateType>
) {
    return {
        select: createSelectFn(state),
        // Untracked: updating state (which reads the current state) inside an Angular `effect` must not make the `effect` depend on the state
        get: (): StateType => {
            return untracked(state);
        },
        set: (v: StateType): void => {
            state.set(v);
        },
    };
}
