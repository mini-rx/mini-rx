/*!
 * Based on ts-action (https://github.com/cartant/ts-action).
 *
 * MIT License
 *
 * Copyright (c) 2017-2019 Nicholas Jamieson and contributors
 *
 * Permission is hereby granted, free of charge, to any person obtaining a copy
 * of this software and associated documentation files (the "Software"), to deal
 * in the Software without restriction, including without limitation the rights
 * to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
 * copies of the Software, and to permit persons to whom the Software is
 * furnished to do so, subject to the following conditions:
 *
 * The above copyright notice and this permission notice shall be included in all
 * copies or substantial portions of the Software.
 *
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 * FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 * LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
 * OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
 * SOFTWARE.
 */

import { ActionCreator } from './action';
import { Action, Reducer } from './models';

interface On<S> {
    types: string[];
    reducer: Reducer<S>;
}

export function on<S, C extends [ActionCreator, ...ActionCreator[]]>(
    ...args: [...C, (state: S, action: ReturnType<C[number]>) => S]
): On<S> {
    // The reducer only invokes this handler for the registered action types.
    const handler = args.pop() as Reducer<S>;
    const creators = args as ActionCreator[];
    return { types: creators.map((creator) => creator.type), reducer: handler };
}

export function reducer<S>(
    initialState: S,
    ...handlers: On<S>[]
): (state: S | undefined, action: Action) => S {
    const byType = new Map<string, Reducer<S>>();
    for (const handler of handlers) {
        for (const type of handler.types) {
            if (byType.has(type)) {
                console.warn(`${type} already specified in an 'on' call.`);
            } else {
                byType.set(type, handler.reducer);
            }
        }
    }
    return (state = initialState, action) => {
        const handler = byType.get(action.type);
        return handler ? handler(state, action) : state;
    };
}
