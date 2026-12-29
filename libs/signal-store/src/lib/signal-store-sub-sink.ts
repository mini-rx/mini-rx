import { DestroyRef, inject } from '@angular/core';
import { createSubSink, miniRxError } from '@mini-rx/common';
import { Subscription } from 'rxjs';

export function createSignalStoreSubSink() {
    const subSink = createSubSink();
    let isDestroyed = false;

    inject(DestroyRef).onDestroy(() => {
        isDestroyed = true;
        subSink.unsubscribe();
    });

    return {
        // Call this before subscribing (or before converting a Signal to an Observable, which starts reading the Signal)
        assertIsNotDestroyed(): void | never {
            if (isDestroyed) {
                miniRxError('Store has already been destroyed.');
            }
        },
        set sink(sub: Subscription) {
            subSink.sink = sub;
        },
    };
}
