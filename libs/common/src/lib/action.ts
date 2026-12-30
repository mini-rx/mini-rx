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

import { Action } from './models';

export type ActionCreator = ((...args: never[]) => Action) & { readonly type: string };

interface ActionConfig<Kind, P> {
    kind: Kind;
    value?: P;
}

export function payload<P>(): ActionConfig<'payload', P> {
    return { kind: 'payload' };
}

export function props<P extends object>(): ActionConfig<'props', P> {
    return { kind: 'props' };
}

export function action<T extends string>(type: T): (() => { type: T }) & { readonly type: T };
export function action<T extends string, P>(
    type: T,
    config: ActionConfig<'payload', P>
): ((payload: P) => { type: T; payload: P }) & { readonly type: T };
export function action<T extends string, P extends object>(
    type: T,
    config: ActionConfig<'props', P>
): ((props: P & { type?: never }) => P & { type: T }) & { readonly type: T };
export function action(
    type: string,
    config?: ActionConfig<'payload' | 'props', unknown>
): ActionCreator {
    const creator = (value?: unknown) => {
        switch (config?.kind) {
            case 'payload':
                return { type, payload: value };
            case 'props':
                return { ...(value as object), type };
            default:
                return { type };
        }
    };
    return Object.assign(creator, { type });
}
