[![npm version](https://badge.fury.io/js/mini-rx-store-ng.svg)](https://www.npmjs.com/package/mini-rx-store-ng)

# Angular Integration for [MiniRx Store](https://github.com/spierala/mini-rx-store)

Register MiniRx in your Angular application providers. Inject `Store` and `Actions` from `mini-rx-store` in your components and services.

```ts
import { ApplicationConfig } from '@angular/core';
import { provideStore, provideFeature, provideEffects } from 'mini-rx-store-ng';
import { todosReducer, TodoEffects } from './todos';

export const appConfig: ApplicationConfig = {
    providers: [
        provideStore({}),
        provideFeature('todos', todosReducer),
        provideEffects(TodoEffects),
    ],
};
```

### Migrating from deprecated Angular modules

Move each registration from `imports` to `providers`. Existing modules remain available.

| Deprecated registration | Replacement |
| --- | --- |
| `StoreModule.forRoot(config)` | `provideStore(config)` |
| `StoreModule.forFeature(name, reducer, config)` | `provideFeature(name, reducer, config)` |
| `EffectsModule.register([TodoEffects])` | `provideEffects(TodoEffects)` |
| `ComponentStoreModule.forRoot(config)` | `provideComponentStoreConfig(config)` |

`provideEffects` accepts an array or individual classes. You can also register features and effects in route providers.

### Getting Started

#### Requirements
* Angular >= 17

#### Installation

`npm i mini-rx-store-ng`

#### Docs
- 🤓 Learn more about the MiniRx Angular Integration on the [docs site](https://spierala.github.io/mini-rx-store/docs/angular)
