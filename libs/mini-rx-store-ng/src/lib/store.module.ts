import { ModuleWithProviders, NgModule } from '@angular/core';
import { FeatureConfig, Reducer, StoreConfig } from 'mini-rx-store';
import { provideFeature, provideStore } from './providers';

/** @deprecated Use provideStore() instead. */
@NgModule()
export class StoreRootModule {}

/** @deprecated Use provideFeature() instead. */
@NgModule()
export class StoreFeatureModule {}

/** @deprecated Use provideStore() and provideFeature() instead. */
@NgModule()
export class StoreModule {
    static forRoot<T>(config: StoreConfig<T>): ModuleWithProviders<StoreRootModule> {
        return { ngModule: StoreRootModule, providers: [provideStore(config)] };
    }

    static forFeature<T>(
        featureName: string,
        reducer: Reducer<T>,
        config?: Partial<FeatureConfig<T>>
    ): ModuleWithProviders<StoreFeatureModule> {
        return {
            ngModule: StoreFeatureModule,
            providers: [provideFeature(featureName, reducer, config)],
        };
    }
}
