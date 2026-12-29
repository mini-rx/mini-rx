/**
 * @deprecated Not used by MiniRx anymore.
 * Do not remove: already published versions of `mini-rx-store` and `@mini-rx/signal-store` import it and accept any newer version of `@mini-rx/common` (">= 2.1.0")
 */
export function isKey<T extends object>(obj: T, k: PropertyKey): k is keyof T {
    return k in obj;
}
