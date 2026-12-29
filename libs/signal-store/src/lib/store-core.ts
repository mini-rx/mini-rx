import { signal, untracked } from '@angular/core';
import { Observable } from 'rxjs';
import { Action, AppState, createRegisterEffectFn, createStore } from '@mini-rx/common';
import { createSelectableWritableSignal } from './create-selectable-signal';

export const storeCore = createStore(createSelectableWritableSignal<AppState>(signal({})));
// Untracked: when an action is dispatched inside an Angular `effect`, then the `effect` must not depend on Signals which are read by RxJS effects
export const actions$: Observable<Action> = new Observable((subscriber) =>
    storeCore.actions$.subscribe((action) => untracked(() => subscriber.next(action)))
);
export const rxEffect = createRegisterEffectFn(storeCore.dispatch);
