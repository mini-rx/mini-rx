import { createNgModule, inject, Injectable, NgModule, NgModuleRef } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { tap } from 'rxjs';
import { Actions, createRxEffect, ofType } from '@mini-rx/common';
import { Store } from '../store';
import { StoreModule } from '../modules/store.module';
import { EffectsModule } from '../modules/effects.module';

describe('EffectsModule', () => {
    const effectSpy = jest.fn();

    @Injectable()
    class SomeEffects {
        effect$ = createRxEffect(inject(Actions).pipe(ofType('load'), tap(effectSpy)), {
            dispatch: false,
        });
    }

    @NgModule({ imports: [EffectsModule.register([SomeEffects])] })
    class LazyModule {}

    @NgModule({ imports: [EffectsModule.register([])] })
    class LazyChildModuleWithoutEffects {}

    it('should be possible to register an empty array', () => {
        TestBed.configureTestingModule({
            imports: [StoreModule.forRoot({}), EffectsModule.register([])],
        });
        const store = TestBed.inject(Store);

        const lazyModule = createNgModule(LazyModule, TestBed.inject(NgModuleRef).injector);
        store.dispatch({ type: 'load' });
        expect(effectSpy).toHaveBeenCalledTimes(1);

        // An empty array must not register the effects of the parent module again
        createNgModule(LazyChildModuleWithoutEffects, lazyModule.injector);
        store.dispatch({ type: 'load' });
        expect(effectSpy).toHaveBeenCalledTimes(2);
    });
});
