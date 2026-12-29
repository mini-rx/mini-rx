import { computed, Signal } from '@angular/core';
import { createDeepSignal, DeepSignal } from './deep-signal';

export function createSelectSignalsFn<StateType extends object>(state: Signal<StateType>) {
    const deepSignal: DeepSignal<StateType> = createDeepSignal(state);

    function selectSignals<R>(mapFn: (state: DeepSignal<StateType>) => R): Signal<R>;
    function selectSignals<KeyType extends keyof StateType>(
        key: KeyType
    ): Signal<StateType[KeyType]>;
    function selectSignals(mapFnOrKey: any): Signal<any> {
        if (typeof mapFnOrKey === 'function') {
            // The `mapFn` runs again only if one of the Signals which are read by the `mapFn` changes
            return computed(() => mapFnOrKey(deepSignal));
        }

        // The state is undefined after a FeatureStore was destroyed
        return computed(() => (state() as StateType | undefined)?.[mapFnOrKey as keyof StateType]);
    }

    return selectSignals;
}
