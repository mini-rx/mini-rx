import { inject, Injector, isSignal, Signal, untracked } from '@angular/core';
import { toObservable } from '@angular/core/rxjs-interop';
import { isObservable, Observable, Subject } from 'rxjs';
import { defaultEffectsErrorHandler } from '@mini-rx/common';
import { createSignalStoreSubSink } from './signal-store-sub-sink';

export function createRxEffectFn() {
    const subSink = createSignalStoreSubSink();
    // `toObservable` stops reading the Signal when this injector is destroyed (e.g. together with the component)
    const injector = inject(Injector);

    function rxEffect<
        // Credits for the typings go to NgRx (Component Store): https://github.com/ngrx/platform/blob/13.1.0/modules/component-store/src/component-store.ts#L279-L291
        ProvidedType = void,
        // The actual origin$ type, which could be unknown, when not specified
        OriginType extends Observable<ProvidedType> | unknown = Observable<ProvidedType>,
        // Unwrapped actual type of the origin$ Observable, after default was applied
        ObservableType = OriginType extends Observable<infer A> ? A : never,
        // Return either an empty callback or a function requiring specific types as inputs
        ReturnType = ProvidedType | ObservableType extends void
            ? () => void
            : (
                  observableOrValue:
                      | ObservableType
                      | Observable<ObservableType>
                      | Signal<ObservableType>
              ) => void
    >(effectFn: (origin$: OriginType) => Observable<unknown>): ReturnType {
        const subject = new Subject<ObservableType>();
        // Untracked: when the effect is triggered inside an Angular `effect`, then the `effect` must not depend on Signals which are read by the RxJS effect
        const next = (v: ObservableType) => untracked(() => subject.next(v));
        const effect$ = effectFn(subject as OriginType);
        subSink.sink = effect$.pipe(defaultEffectsErrorHandler).subscribe();

        return ((
            observableOrValue?: ObservableType | Observable<ObservableType> | Signal<ObservableType>
        ) => {
            if (isSignal(observableOrValue) || isObservable(observableOrValue)) {
                subSink.assertIsNotDestroyed();

                const observable$: Observable<ObservableType> = isSignal(observableOrValue)
                    ? toObservable(observableOrValue, { injector })
                    : observableOrValue;
                subSink.sink = observable$.subscribe(next);
            } else {
                next(observableOrValue as ObservableType);
            }
        }) as unknown as ReturnType;
    }

    return rxEffect;
}
