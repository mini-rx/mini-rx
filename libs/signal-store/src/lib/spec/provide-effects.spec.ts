import {
    createEnvironmentInjector,
    EnvironmentInjector,
    EnvironmentProviders,
    inject,
    Injectable,
} from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { map, tap } from 'rxjs';
import { Actions, createRxEffect, ofType } from '@mini-rx/common';
import { provideEffects, provideStore } from '../providers';
import { storeCore } from '../store-core';
import { destroyStore } from './_spec-helpers';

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
});
