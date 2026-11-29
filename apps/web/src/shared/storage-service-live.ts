import { Effect, Layer } from "effect";
import type { AtomRegistry } from "effect/reactivity";
import {
    createStore,
    get as idbGet,
    set as idbSet,
    type UseStore
} from "idb-keyval";
import { StorageService } from "@ahademy/domain";

export type { UseStore };

export const isBrowserIndexedDbAvailable = (): boolean =>
    typeof globalThis !== "undefined" &&
    "indexedDB" in globalThis &&
    globalThis.indexedDB !== undefined;

export const createBrowserIdbStore = (
    dbName: string,
    storeName: string
): UseStore => createStore(dbName, storeName);

export const readBrowserIdbValue = (
    key: IDBValidKey,
    customStore?: UseStore | undefined
): Promise<unknown> =>
    customStore !== undefined ? idbGet<unknown>(key, customStore) : idbGet<unknown>(key);

export const writeBrowserIdbValue = (
    key: IDBValidKey,
    value: string | number | boolean | null | Readonly<Record<string, unknown>>,
    customStore?: UseStore | undefined
): Promise<void> =>
    customStore !== undefined ? idbSet(key, value, customStore) : idbSet(key, value);

export const removeLocalStorageKeysByPrefix = (
    prefixes: ReadonlyArray<string>
): void => {
    if (
        typeof window === "undefined" ||
        !("localStorage" in window) ||
        prefixes.length === 0
    ) {
        return;
    }
    try {
        const keysToRemove: Array<string> = [];
        for (let idx = 0; idx < window.localStorage.length; idx += 1) {
            const candidate = window.localStorage.key(idx);
            if (
                candidate !== null &&
                prefixes.some((prefix) => candidate.startsWith(prefix))
            ) {
                keysToRemove.push(candidate);
            }
        }
        for (const key of keysToRemove) {
            window.localStorage.removeItem(key);
        }
    } catch {
        return;
    }
};

export const clearUserScopedConceptCanvasStorage = (): void => {
    removeLocalStorageKeysByPrefix([
        "ahademy:mindmap:concept:",
        "ahademy:whiteboard:concept:",
        "ahademy:whiteboard:exam:"
    ]);
};

export type UserSessionResetHook = (registry: AtomRegistry.AtomRegistry) => void;

const userSessionResetHooks = new Set<UserSessionResetHook>();

export const registerUserSessionResetHook = (
    hook: UserSessionResetHook
): (() => void) => {
    userSessionResetHooks.add(hook);
    return () => {
        userSessionResetHooks.delete(hook);
    };
};

export const runUserSessionResetHooks = (
    registry: AtomRegistry.AtomRegistry
): void => {
    for (const hook of userSessionResetHooks) {
        hook(registry);
    }
};

export const storageServiceImplementation = {
    getItem: (key: string): string | null => {
        if (typeof window === "undefined" || !("localStorage" in window)) {
            return null;
        }
        try {
            return window.localStorage.getItem(key);
        } catch {
            return null;
        }
    },
    setItem: (key: string, value: string): void => {
        if (typeof window === "undefined" || !("localStorage" in window)) {
            return;
        }
        try {
            window.localStorage.setItem(key, value);
        } catch {
            // Ignore quota or sandboxed storage errors
        }
    },
    removeItem: (key: string): void => {
        if (typeof window === "undefined" || !("localStorage" in window)) {
            return;
        }
        try {
            window.localStorage.removeItem(key);
        } catch {
            // Ignore storage access errors
        }
    },
};

export const StorageServiceLive = Layer.sync(StorageService, () =>
    StorageService.of({
        getItem: (key) => Effect.sync(() => storageServiceImplementation.getItem(key)),
        setItem: (key, value) => Effect.sync(() => storageServiceImplementation.setItem(key, value)),
        removeItem: (key) => Effect.sync(() => storageServiceImplementation.removeItem(key)),
    })
);
