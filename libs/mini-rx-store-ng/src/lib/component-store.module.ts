import { ModuleWithProviders, NgModule } from '@angular/core';
import { ComponentStoreConfig, configureComponentStores } from 'mini-rx-store';

/** @deprecated Use provideComponentStoreConfig() instead. */
@NgModule()
export class ComponentStoreModule {
    static forRoot(config: ComponentStoreConfig): ModuleWithProviders<ComponentStoreModule> {
        configureComponentStores(config);

        return {
            ngModule: ComponentStoreModule,
        };
    }
}
