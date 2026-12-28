import { inject, Injector, isSignal, Signal } from '@angular/core';
import { toObservable } from '@angular/core/rxjs-interop';
import { Observable } from 'rxjs';
import { OperationType, UpdateStateCallback } from '@mini-rx/common';
import { createSignalStoreSubSink } from './signal-store-sub-sink';

export function createConnectFn<StateType>(updateStateCallback: UpdateStateCallback<StateType>) {
    const subSink = createSignalStoreSubSink();
    // `toObservable` stops reading the Signal when this injector is destroyed (e.g. together with the component)
    const injector = inject(Injector);

    return <K extends keyof StateType, ValueType = StateType[K]>(
        dict: Record<K, Observable<ValueType> | Signal<ValueType>>
    ) => {
        subSink.assertIsNotDestroyed();

        const keys: K[] = Object.keys(dict) as K[];

        keys.forEach((key) => {
            const observableOrSignal: Observable<ValueType> | Signal<ValueType> = dict[key];
            const obs$ = isSignal(observableOrSignal)
                ? toObservable(observableOrSignal, { injector })
                : observableOrSignal;
            subSink.sink = obs$.subscribe((v) => {
                updateStateCallback(
                    {
                        [key]: v,
                    } as unknown as Partial<StateType>,
                    OperationType.CONNECTION,
                    key as string
                );
            });
        });
    };
}
