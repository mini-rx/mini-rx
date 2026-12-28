// Copied from with small modifications: https://github.com/jsdf/deep-freeze/blob/v1.1.1/index.js

// Original License:
// This software is released to the public domain.
//
// It is based in part on the deepFreeze function from:
// https://developer.mozilla.org/en-US/docs/JavaScript/Reference/Global_Objects/Object/freeze
//
// https://developer.mozilla.org/en-US/docs/Project:Copyrights

import { isFunction } from './is-function';

// Remember the objects which are already deeply frozen: the unchanged parts of the state do not have to be traversed again for every action
// `Object.isFrozen` is not sufficient, because an object can be frozen while its nested objects are not
const deeplyFrozenObjects = new WeakSet<object>();

export function deepFreeze(o: any) {
    const oIsFunction = isFunction(o);

    if (o === null || (typeof o !== 'object' && !oIsFunction) || deeplyFrozenObjects.has(o)) {
        return o;
    }

    // Typed arrays (e.g. `Uint8Array`) can not be frozen: `Object.freeze` would throw
    if (ArrayBuffer.isView(o)) {
        return o;
    }

    Object.freeze(o);
    deeplyFrozenObjects.add(o); // Add the object before traversing its properties to support circular references

    Object.getOwnPropertyNames(o).forEach((prop) => {
        if (oIsFunction && (prop === 'caller' || prop === 'callee' || prop === 'arguments')) {
            return;
        }
        deepFreeze(o[prop]);
    });

    return o;
}
