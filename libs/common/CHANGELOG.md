# Changelog

This file was generated using [@jscutlery/semver](https://github.com/jscutlery/semver).

## [2.2.0](https://github.com/spierala/mini-rx-store/compare/common-2.1.0...common-2.2.0) (2026-12-29)


### Features

* **common:** allow strings as extension id ([0985ea9](https://github.com/spierala/mini-rx-store/commit/0985ea996bc1cbc0f4ecbfe82b9ac3ffbb8e3ff6))


### Bug Fixes

* **common, signal-store:** do not leave subscriptions open when the store is destroyed ([8e15385](https://github.com/spierala/mini-rx-store/commit/8e1538592e106fe2371586c94efaed6129036ee9))
* **common:** do not record failed actions for undo ([fc9b77a](https://github.com/spierala/mini-rx-store/commit/fc9b77a4c9e5b88c542910526b4229e4495b3c29))
* **common:** ignore empty class fields when registering effects ([ea8fe11](https://github.com/spierala/mini-rx-store/commit/ea8fe118c4a8698f89f2e82978592cd3de64a949))
* **common:** keep configured initialState when undoing actions ([866add2](https://github.com/spierala/mini-rx-store/commit/866add226cb33e9b9dd49e796dfd444525b9f20f))
* **common:** keep current state if an action can not be undone ([f1551b1](https://github.com/spierala/mini-rx-store/commit/f1551b1f1b710407a6ae3d63f1feafa70ddbe72d))
* **common:** replay undo actions with the reducers of their time ([bf315e5](https://github.com/spierala/mini-rx-store/commit/bf315e533bc3eb0a44c0033108447dfe140936bf))
* **common:** require argument of tapResponse ([bc08181](https://github.com/spierala/mini-rx-store/commit/bc081812d498cdeb05b821a27ffa4f1539a724b8))
* **common:** support typed arrays and nested frozen objects in ImmutableStateExtension ([47be0db](https://github.com/spierala/mini-rx-store/commit/47be0dbe719b771fefabfbd9a7b93e554b0b0a52))
* **mini-rx-store, signal-store:** select undefined if state key does not exist ([2d6d750](https://github.com/spierala/mini-rx-store/commit/2d6d750305cae56ec235cb5f0ae4a04cebe1bdbf))

## [2.1.0](https://github.com/spierala/mini-rx-store/compare/common-2.0.0...common-2.1.0) (2025-06-11)


### Features

* **mini-rx-store, signal-store:** select state with state key ([e7c8bdc](https://github.com/spierala/mini-rx-store/commit/e7c8bdc28eca29e84e594750aeef49de619a63e1))

## [2.0.0](https://github.com/spierala/mini-rx-store/compare/common-2.0.0-alpha.2...common-2.0.0) (2025-01-27)

## [2.0.0-alpha.2](https://github.com/spierala/mini-rx-store/compare/common-2.0.0-alpha.1...common-2.0.0-alpha.2) (2024-12-11)


### Features

* **common:** hasFeatureReducers ([3ad948f](https://github.com/spierala/mini-rx-store/commit/3ad948f94d57a884b7a8e0d03d46f1caac26b22c))


### Bug Fixes

* **common:** subsink ([fda0f70](https://github.com/spierala/mini-rx-store/commit/fda0f70652e64cabdd1a3e39670745c878dd26d3))

## [2.0.0-alpha.1](https://github.com/spierala/mini-rx-store/compare/common-2.0.0-alpha.0...common-2.0.0-alpha.1) (2024-07-18)


### Bug Fixes

* **common:** make createEffect work with TS 5.3 ([c904c36](https://github.com/spierala/mini-rx-store/commit/c904c368378f11b9e2ba8b65429237eb3c6be543)), closes [#216](https://github.com/spierala/mini-rx-store/issues/216)
