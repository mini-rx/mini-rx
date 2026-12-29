# Changelog

This file was generated using [@jscutlery/semver](https://github.com/jscutlery/semver).

## [3.1.3](https://github.com/spierala/mini-rx-store/compare/signal-store-3.1.2...signal-store-3.1.3) (2026-12-29)


### Bug Fixes

* **common, signal-store:** do not leave subscriptions open when the store is destroyed ([8e15385](https://github.com/spierala/mini-rx-store/commit/8e1538592e106fe2371586c94efaed6129036ee9))
* **common:** ignore empty class fields when registering effects ([ea8fe11](https://github.com/spierala/mini-rx-store/commit/ea8fe118c4a8698f89f2e82978592cd3de64a949))
* **mini-rx-store, signal-store:** only allow compatible versions of @mini-rx/common ([e3c4109](https://github.com/spierala/mini-rx-store/commit/e3c4109413a40ccfc19bd36c713cef52069251fa))
* **mini-rx-store, signal-store:** require @mini-rx/common 2.2.0 ([3c1d3d3](https://github.com/spierala/mini-rx-store/commit/3c1d3d3ac625d9666197b986849e83a41e10f2ca))
* **mini-rx-store, signal-store:** select state with falsy keys ([032c4fd](https://github.com/spierala/mini-rx-store/commit/032c4fd46a9b7bb293b3c20ddb892e5219dbce4c))
* **mini-rx-store, signal-store:** select undefined if state key does not exist ([2d6d750](https://github.com/spierala/mini-rx-store/commit/2d6d750305cae56ec235cb5f0ae4a04cebe1bdbf))
* **signal-store, mini-rx-store-ng:** support empty array in EffectsModule.register ([09b07ba](https://github.com/spierala/mini-rx-store/commit/09b07ba901cb2e12126cc75e9e7b2325dd13520e))
* **signal-store:** do not track signals which are read by RxJS effects ([4a1fd6a](https://github.com/spierala/mini-rx-store/commit/4a1fd6ae8eaefcb598524ee99ab61ac2f761281b))
* **signal-store:** do not track state when updating it inside an effect ([09db0da](https://github.com/spierala/mini-rx-store/commit/09db0da58532d50c3e21d81ccd8685436ad058cf))
* **signal-store:** initialize store before effects regardless of provider order ([3d8d954](https://github.com/spierala/mini-rx-store/commit/3d8d95475efc4ecac3d2e3d226786f9b09596d41))
* **signal-store:** stop reading signals when the component is destroyed ([9ebbc42](https://github.com/spierala/mini-rx-store/commit/9ebbc421eceaf770cec0e041d94f3f9df5f0be35))
* **signal-store:** support arrays and empty calls in provideEffects ([b4fad1e](https://github.com/spierala/mini-rx-store/commit/b4fad1ee4a1afaa3d277162a4314509295d7f1da))
* **signal-store:** support provideFeature before provideStore ([1ad6ec1](https://github.com/spierala/mini-rx-store/commit/1ad6ec18c6b988b5f4e38de1c1b45282dc680e57))

## [3.1.2](https://github.com/spierala/mini-rx-store/compare/signal-store-3.1.1...signal-store-3.1.2) (2025-06-11)

## [3.1.1](https://github.com/spierala/mini-rx-store/compare/signal-store-3.1.0...signal-store-3.1.1) (2025-06-11)

## [3.1.0](https://github.com/spierala/mini-rx-store/compare/signal-store-3.0.1...signal-store-3.1.0) (2025-06-11)


### Features

* **mini-rx-store, signal-store:** select state with state key ([e7c8bdc](https://github.com/spierala/mini-rx-store/commit/e7c8bdc28eca29e84e594750aeef49de619a63e1))

## [3.0.1](https://github.com/spierala/mini-rx-store/compare/signal-store-3.0.0...signal-store-3.0.1) (2025-06-11)


### Bug Fixes

* **signal store:** state getter untracked ([f1328a4](https://github.com/spierala/mini-rx-store/commit/f1328a4438984e6c49dbec6ff65fe8ddcbe41a85))
* **signal store:** state getter untracked ([fe63637](https://github.com/spierala/mini-rx-store/commit/fe6363781f0b18c97369614f9668909fb8ed4384))

## [3.0.0](https://github.com/spierala/mini-rx-store/compare/signal-store-3.0.0-alpha.2...signal-store-3.0.0) (2025-01-27)

## [3.0.0-alpha.2](https://github.com/spierala/mini-rx-store/compare/signal-store-3.0.0-alpha.1...signal-store-3.0.0-alpha.2) (2024-12-11)


### Bug Fixes

* **signal-store:** subsink ([13a34de](https://github.com/spierala/mini-rx-store/commit/13a34deef4fbec826e09b9a3a114e7a0226b5f12))

## [3.0.0-alpha.1](https://github.com/spierala/mini-rx-store/compare/signal-store-3.0.0-alpha.0...signal-store-3.0.0-alpha.1) (2024-07-18)


### ⚠ BREAKING CHANGES

* **signal-store:** signal store requires now Angular 17 and @mini-rx/common 2

### Bug Fixes

* **signal-store:** make createEffect work with TS 5.3 ([b953bdb](https://github.com/spierala/mini-rx-store/commit/b953bdb46fd879f7ac608421bad02efc969a8d5d)), closes [#216](https://github.com/spierala/mini-rx-store/issues/216)

## [2.0.0](https://github.com/spierala/mini-rx-store/compare/signal-store-1.0.1...signal-store-2.0.0) (2024-04-18)

### ⚠ BREAKING CHANGES

* **signal-store:** FeatureStore.state and ComponentStore.state do not return a Signal anymore

### Features

* **signal-store:** imperative state read returns raw state ([67af68d](https://github.com/spierala/mini-rx-store/commit/67af68df0c99494b855f79320ba39dcad31c5ee2))

### [1.0.1](https://github.com/spierala/mini-rx-store/compare/signal-store-1.0.0...signal-store-1.0.1) (2024-03-01)
