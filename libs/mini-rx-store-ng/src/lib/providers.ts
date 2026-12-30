// Credits go to Marko Stanimirović
// Copied from with small modifications: https://github.com/markostanimirovic/juliette/blob/1.2.0/projects/juliette-ng/src/lib/effects.module.ts

// MIT License
//
// Copyright (c) 2020 Marko Stanimirović
//
// Permission is hereby granted, free of charge, to any person obtaining a copy
// of this software and associated documentation files (the "Software"), to deal
// in the Software without restriction, including without limitation the rights
// to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
// copies of the Software, and to permit persons to whom the Software is
// furnished to do so, subject to the following conditions:
//
// The above copyright notice and this permission notice shall be included in all
// copies or substantial portions of the Software.
//
// THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
// IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
// FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
// AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
// LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
// OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
// SOFTWARE.

import {
    ENVIRONMENT_INITIALIZER,
    EnvironmentProviders,
    inject,
    InjectionToken,
    makeEnvironmentProviders,
    Type,
} from '@angular/core';
import {
    fromClassesWithEffectsToClassProviders,
    fromObjectsWithEffectsToEffects,
} from './effects-mapper';
import {
    ComponentStoreConfig,
    configureComponentStores,
    Actions,
    actions$,
    configureStore,
    ExtensionId,
    FeatureConfig,
    Reducer,
    ReduxDevtoolsExtension,
    Store,
    StoreConfig,
} from 'mini-rx-store';
import { NgReduxDevtoolsExtension } from './ng-redux-devtools.extension';

const STORE_CONFIG = new InjectionToken<StoreConfig<any>>('@mini-rx/store-config');
function storeFactory(config: StoreConfig<Record<string, any>>) {
    config.extensions = config.extensions?.map((ext) => {
        if (ext.id === ExtensionId.REDUX_DEVTOOLS) {
            // Use NgReduxDevtoolsExtension which uses NgZone.run (to make sure that Angular updates the View when using time-travel)
            return new NgReduxDevtoolsExtension(
                (ext as ReduxDevtoolsExtension).optionsForNgExtension
            );
        }
        return ext;
    });

    return configureStore(config);
}

// Angular 17 and 18 do not have provideEnvironmentInitializer.
function initialize(callback: () => void) {
    return { provide: ENVIRONMENT_INITIALIZER, multi: true, useValue: callback };
}

export function provideStore<T>(config: StoreConfig<T>): EnvironmentProviders {
    return makeEnvironmentProviders([
        { provide: STORE_CONFIG, useValue: config },
        { provide: Store, useFactory: storeFactory, deps: [STORE_CONFIG] },
        { provide: Actions, useValue: actions$ },
        initialize(() => inject(Store)),
    ]);
}

const FEATURES = new InjectionToken<
    { featureName: string; reducer: Reducer<any>; config?: FeatureConfig<any> }[]
>('@mini-rx/features');
const FEATURE_PROVIDER = new InjectionToken<void>('@mini-rx/feature-provider');

function registerFeatures(): void {
    const store = inject(Store);
    inject(FEATURES).forEach(({ featureName, reducer, config }) =>
        store.feature(featureName, reducer, config)
    );
}

export function provideFeature<T>(
    featureName: string,
    reducer: Reducer<T>,
    config?: Partial<FeatureConfig<T>>
): EnvironmentProviders {
    return makeEnvironmentProviders([
        {
            provide: FEATURES,
            multi: true,
            useValue: { featureName, reducer, config },
        },
        { provide: FEATURE_PROVIDER, useFactory: registerFeatures },
        initialize(() => inject(FEATURE_PROVIDER)),
    ]);
}

const OBJECTS_WITH_EFFECTS = new InjectionToken<any[]>('@mini-rx/objectsWithEffects');
const EFFECTS_PROVIDER = new InjectionToken<void>('@mini-rx/effects-provider');

function registerEffects(): void {
    const store = inject(Store);
    // Effects can select feature state during construction, regardless of provider order.
    inject(FEATURE_PROVIDER, { optional: true });
    const effects = fromObjectsWithEffectsToEffects(inject(OBJECTS_WITH_EFFECTS));
    effects.forEach((effect) => store.effect(effect));
}

export function provideEffects(classesWithEffects: Type<any>[]): EnvironmentProviders;
export function provideEffects(...classesWithEffects: Type<any>[]): EnvironmentProviders;
export function provideEffects(...classes: (Type<any> | Type<any>[])[]): EnvironmentProviders {
    const effects = classes.flat();
    if (!effects.length) {
        return makeEnvironmentProviders([]);
    }

    return makeEnvironmentProviders([
        ...fromClassesWithEffectsToClassProviders(OBJECTS_WITH_EFFECTS, effects),
        { provide: EFFECTS_PROVIDER, useFactory: registerEffects },
        initialize(() => inject(EFFECTS_PROVIDER)),
    ]);
}

export function provideComponentStoreConfig(config: ComponentStoreConfig): EnvironmentProviders {
    return makeEnvironmentProviders([initialize(() => configureComponentStores(config))]);
}
