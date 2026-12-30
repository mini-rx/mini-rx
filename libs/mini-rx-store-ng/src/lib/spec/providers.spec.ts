import { createEnvironmentInjector, EnvironmentInjector, inject, Injectable } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
    Actions,
    createComponentStore,
    createEffect,
    StoreExtension,
    ofType,
    Store,
} from 'mini-rx-store';
import { take, tap } from 'rxjs';
import {
    provideComponentStoreConfig,
    provideEffects,
    provideFeature,
    provideStore,
} from '../../index';

it('initializes all features before effects and registers each effect once', () => {
    const initialState = jest.fn();
    const onLoad = jest.fn();

    @Injectable()
    class ReadState {
        constructor() {
            inject(Store)
                .select((state) => state)
                .pipe(take(1))
                .subscribe(initialState);
        }
    }

    @Injectable()
    class LoadEffects {
        load$ = createEffect(inject(Actions).pipe(ofType('load'), tap(onLoad)), {
            dispatch: false,
        });
    }

    const reducer = (state = { count: 0 }) => state;
    TestBed.configureTestingModule({
        providers: [
            provideEffects(ReadState),
            provideEffects([LoadEffects]),
            provideFeature('first', reducer),
            provideFeature('second', reducer, { initialState: { count: 2 } }),
            provideStore({}),
        ],
    });

    const child = createEnvironmentInjector(
        [provideEffects([])],
        TestBed.inject(EnvironmentInjector)
    );
    expect(initialState).toHaveBeenCalledTimes(1);
    expect(initialState).toHaveBeenCalledWith({ first: { count: 0 }, second: { count: 2 } });
    child.get(Store).dispatch({ type: 'load' });
    expect(onLoad).toHaveBeenCalledTimes(1);
    child.destroy();
});

it('configures component stores without a root store', () => {
    class Extension extends StoreExtension {
        id = 1;
        hasCsSupport = true as const;
        init = jest.fn(() => (reducer: any) => reducer);
    }
    const extension = new Extension();
    TestBed.configureTestingModule({
        providers: [provideComponentStoreConfig({ extensions: [extension] })],
    });
    TestBed.inject(EnvironmentInjector);
    createComponentStore({ count: 0 });
    expect(extension.init).toHaveBeenCalledTimes(1);
});
