// Credits go to NgRx
// Code and typings are taken from NgRx with modifications:
// https://github.com/ngrx/platform/blob/22.0.1/modules/signals/src/deep-signal.ts
// https://github.com/ngrx/platform/blob/22.0.1/modules/signals/src/ts-helpers.ts

// The MIT License (MIT)
//
// Copyright (c) 2017-2023 Brandon Roberts, Mike Ryan, Victor Savkin, Rob Wormald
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

import { computed, isSignal, Signal, untracked } from '@angular/core';

type NonRecord =
    | Iterable<any>
    | WeakSet<any>
    | WeakMap<any, any>
    | Promise<any>
    | Date
    | Error
    | RegExp
    | ArrayBuffer
    | DataView
    | ((...args: any[]) => any)
    | (abstract new (...args: any[]) => any);

type IsRecord<T> = T extends object ? (T extends NonRecord ? false : true) : false;

type IsUnknownRecord<T> = keyof T extends never
    ? true
    : string extends keyof T
    ? true
    : symbol extends keyof T
    ? true
    : number extends keyof T
    ? true
    : false;

type IsKnownRecord<T> = IsRecord<T> extends true
    ? IsUnknownRecord<T> extends true
        ? false
        : true
    : false;

type HasKnownRecordMember<T> = true extends (T extends unknown ? IsKnownRecord<T> : never)
    ? true
    : false;

type NonRecordMembers<T> = T extends unknown ? (IsKnownRecord<T> extends true ? never : T) : never;

/** A Signal which has nested Signals for the properties of its (object) value */
export type DeepSignal<T> = Signal<T> &
    (IsKnownRecord<T> extends true ? Readonly<{ [K in keyof T]: DeepSignalOf<T[K]> }> : unknown);

export type DeepSignalOf<T> = HasKnownRecordMember<T> extends true
    ? DeepSignalRecordMembers<T> | DeepSignalNonRecordMembers<T>
    : Signal<T>;

type DeepSignalRecordMembers<T> = T extends unknown
    ? IsKnownRecord<T> extends true
        ? DeepSignal<T>
        : never
    : never;

type DeepSignalNonRecordMembers<T> = [NonRecordMembers<T>] extends [never]
    ? never
    : Signal<NonRecordMembers<T>>;

export function createDeepSignal<T>(source: Signal<T>): DeepSignal<T> {
    // The nested Signals are cached as properties of `target`. Use a new Signal in order to
    // - not modify `source`
    // - not expose `set` and `update` if `source` is writable
    const target: any = computed(() => source());

    return new Proxy(target, {
        has(_, prop) {
            return hasProperty(target(), prop) || (prop in target && !isSignal(target[prop]));
        },
        get(_, prop) {
            // Symbols are used by Angular to access the internals of the Signal
            if (typeof prop === 'symbol') {
                return target[prop];
            }

            const value = untracked(target);

            if (hasProperty(value, prop)) {
                if (!isSignal(target[prop])) {
                    Object.defineProperty(target, prop, {
                        // The value can become undefined, e.g. after a FeatureStore was destroyed
                        value: createDeepSignal(computed(() => target()?.[prop])),
                        configurable: true,
                    });
                }
                return target[prop];
            }

            // Keep the nested Signals if there is no value (anymore): reading them returns undefined, like `select('key')`
            if (isSignal(target[prop]) && value !== undefined) {
                delete target[prop];
            }

            if (!isSignal(target[prop])) {
                // Track the value: `signalState.optionalKey?.()` must be evaluated again when the property is added
                target();
            }

            return target[prop];
        },
    });
}

function hasProperty(value: unknown, prop: string | symbol): boolean {
    return (
        isRecord(value) &&
        (Object.hasOwn(value, prop) || (prop in value && !(prop in Object.prototype)))
    );
}

const nonRecords: unknown[] = [
    WeakSet,
    WeakMap,
    Promise,
    Date,
    Error,
    RegExp,
    ArrayBuffer,
    DataView,
    Function,
];

function isRecord(value: unknown): value is Record<string | symbol, unknown> {
    if (value === null || typeof value !== 'object' || isIterable(value)) {
        return false;
    }

    let proto = Object.getPrototypeOf(value);

    while (proto && proto !== Object.prototype) {
        if (nonRecords.includes(proto.constructor)) {
            return false;
        }
        proto = Object.getPrototypeOf(proto);
    }

    return proto === Object.prototype;
}

function isIterable(value: any): value is Iterable<any> {
    return typeof value[Symbol.iterator] === 'function';
}
