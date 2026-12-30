import { importProvidersFrom, NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { AppComponent } from './app.component';
import { DbService } from './api/db.service';
import { provideHttpClient } from '@angular/common/http';
import { HttpClientInMemoryWebApiModule } from 'angular-in-memory-web-api';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { AppRoutingModule } from './app-routing.module';
import { TodosModule } from './modules/todos/todos.module';
import { CounterModule } from './modules/counter/counter.module';
import {
    provideStore,
    provideComponentStoreConfig,
    provideFeature,
    provideEffects,
} from 'mini-rx-store-ng';
import {
    ImmutableStateExtension,
    LoggerExtension,
    UndoExtension,
    ReduxDevtoolsExtension,
} from 'mini-rx-store';
import { ProductsEffects } from './modules/products/state/products.effects';
import { productsReducer } from './modules/products/state/products.reducer';
import { UserModule } from './modules/user/user.module';
import { HashLocationStrategy, LocationStrategy } from '@angular/common';
import { ToastrModule } from 'ngx-toastr';
import { PixelArtModule } from './modules/pixel-art/pixel-art.module';

@NgModule({
    declarations: [AppComponent],
    bootstrap: [AppComponent],
    imports: [
        BrowserModule,
        BrowserAnimationsModule,
        AppRoutingModule,
        ToastrModule.forRoot(),
        TodosModule,
        CounterModule,
        UserModule,
        PixelArtModule,
    ],
    providers: [
        // TODO exclude extensions (ImmutableStateExtension, LoggerExtension) from production: https://ngrx.io/guide/store-devtools/recipes/exclude
        provideStore({
            extensions: [
                new ImmutableStateExtension(),
                new UndoExtension(),
                new LoggerExtension(),
                new ReduxDevtoolsExtension({
                    name: 'MiniRx Angular Demo',
                    maxAge: 25,
                    latency: 250,
                    trace: true,
                    traceLimit: 25,
                }),
            ],
        }),
        provideComponentStoreConfig({
            extensions: [
                // new LoggerExtension()
            ],
        }),
        provideFeature('products', productsReducer),
        provideEffects(ProductsEffects),
        { provide: LocationStrategy, useClass: HashLocationStrategy },
        provideHttpClient(),
        // Must come after `provideHttpClient`: otherwise the in-memory API is not used
        importProvidersFrom(
            HttpClientInMemoryWebApiModule.forRoot(DbService, { delay: 500, put204: false })
        ),
    ],
})
export class AppModule {}
