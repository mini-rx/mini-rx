import {
    createEnvironmentInjector,
    EnvironmentInjector,
    EnvironmentProviders,
    inject,
    Injectable,
} from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { map, tap } from 'rxjs';
import { Action, Actions, createRxEffect, ofType } from '@mini-rx/common';
import { provideEffects, provideFeature, provideStore } from '../providers';
import { Store } from '../store';
import { storeCore } from '../store-core';
import { CounterState, destroyStore } from './_spec-helpers';

describe('provideEffects', () => {
    const effectSpy = jest.fn();

    @Injectable()
    class Effects1 {
        effect$ = createRxEffect(
            inject(Actions).pipe(
                ofType('load'),
                map(() => 'effect1'),
                tap(effectSpy)
            ),
            { dispatch: false }
        );
    }

    @Injectable()
    class Effects2 {
        effect$ = createRxEffect(
            inject(Actions).pipe(
                ofType('load'),
                map(() => 'effect2'),
                tap(effectSpy)
            ),
            { dispatch: false }
        );
    }

    function createInjector(
        providers: EnvironmentProviders[],
        parent = TestBed.inject(EnvironmentInjector)
    ): EnvironmentInjector {
        return createEnvironmentInjector(providers, parent);
    }

    // Effects stay subscribed to the global actions stream, therefore count only the calls for the effects of the current test
    function getEffectCallsAfterLoad(registerEffects: () => void): string[] {
        storeCore.dispatch({ type: 'load' });
        const existingCalls = effectSpy.mock.calls.length;

        registerEffects();
        effectSpy.mockClear();
        storeCore.dispatch({ type: 'load' });

        return effectSpy.mock.calls.slice(existingCalls).map(([v]) => v);
    }

    beforeEach(() => effectSpy.mockClear());

    afterEach(() => destroyStore());

    it('should register effects from multiple arguments', () => {
        const calls = getEffectCallsAfterLoad(() =>
            createInjector([provideStore({}), provideEffects(Effects1, Effects2)])
        );
        expect(calls).toEqual(['effect1', 'effect2']);
    });

    it('should register effects from an array', () => {
        const calls = getEffectCallsAfterLoad(() =>
            createInjector([provideStore({}), provideEffects([Effects1, Effects2])])
        );
        expect(calls).toEqual(['effect1', 'effect2']);
    });

    it('should not throw without effects', () => {
        expect(() => createInjector([provideStore({}), provideEffects()])).not.toThrow();
        destroyStore();
        expect(() => createInjector([provideStore({}), provideEffects([])])).not.toThrow();
    });

    it('should not register the effects of the parent injector again', () => {
        const calls = getEffectCallsAfterLoad(() => {
            const parent = createInjector([provideStore({}), provideEffects(Effects1)]);
            createInjector([provideEffects([])], parent);
        });
        expect(calls).toEqual(['effect1']);
    });

    describe('order of providers', () => {
        const counterReducer = (state: CounterState = { counter: 1 }, action: Action) =>
            action.type === 'inc' ? { counter: state.counter + 1 } : state;

        const stateSpy = jest.fn();

        beforeEach(() => stateSpy.mockClear());

        it('should run effects after the state was updated, also if `provideEffects` is used before `provideStore`', () => {
            // `Actions` is the only dependency: the effect itself does not make sure that the Store is initialized
            @Injectable()
            class ActionsOnlyEffects {
                effect$ = createRxEffect(
                    inject(Actions).pipe(
                        ofType('inc'),
                        tap(() => stateSpy(storeCore.appState.get()))
                    ),
                    { dispatch: false }
                );
            }

            createInjector([
                provideEffects(ActionsOnlyEffects),
                provideStore({ reducers: { count: counterReducer } }),
            ]);

            storeCore.dispatch({ type: 'inc' });
            expect(stateSpy.mock.calls).toEqual([[{ count: { counter: 2 } }]]);
        });

        it('should create effects after the feature state was added, also if `provideEffects` is used before `provideFeature`', () => {
            @Injectable()
            class SelectFeatureStateEffects {
                constructor() {
                    const featureState = inject(Store).select((state) => state['someFeature']);
                    stateSpy(featureState());
                }
            }

            createInjector([
                provideEffects(SelectFeatureStateEffects),
                provideFeature('someFeature', counterReducer),
                provideStore({}),
            ]);

            expect(stateSpy.mock.calls).toEqual([[{ counter: 1 }]]);
        });

        it.each([
            ['store', 'feature', 'effects'],
            ['store', 'effects', 'feature'],
            ['feature', 'store', 'effects'],
            ['feature', 'effects', 'store'],
            ['effects', 'store', 'feature'],
            ['effects', 'feature', 'store'],
        ])('should support the order: %s, %s, %s', (...order) => {
            @Injectable()
            class SomeEffects {
                constructor() {
                    stateSpy(inject(Store).select((state) => state['anyOrder'])());
                }
            }

            const providers: Record<string, EnvironmentProviders> = {
                store: provideStore({ reducers: { root: counterReducer } }),
                feature: provideFeature('anyOrder', counterReducer),
                effects: provideEffects(SomeEffects),
            };

            createInjector(order.map((v) => providers[v]));

            expect(stateSpy.mock.calls).toEqual([[{ counter: 1 }]]);
            expect(storeCore.appState.get()).toEqual({
                root: { counter: 1 },
                anyOrder: { counter: 1 },
            });
        });
    });
});
