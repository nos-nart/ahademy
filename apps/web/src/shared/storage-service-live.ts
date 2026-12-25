import { Effect, Layer } from "effect";
import type { AtomRegistry } from "effect/reactivity";
import {
    clear as idbClear,
    createStore,
    get as idbGet,
    set as idbSet,
    type UseStore
} from "idb-keyval";
import { STUDENT_SCHEDULE_STORAGE_KEY, StorageService } from "@ahademy/domain";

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

const STORAGE_OWNER_USER_ID_KEY = "ahademy:storage-owner-user-id:v1";

export const getStoredStorageOwnerUserId = (): string | null => {
    const raw = storageServiceImplementation.getItem(STORAGE_OWNER_USER_ID_KEY);
    if (raw === null) {
        return null;
    }
    const trimmed = raw.trim();
    return trimmed.length > 0 && trimmed !== "guest" ? trimmed : null;
};

export const setStoredStorageOwnerUserId = (userId: string): void => {
    const trimmed = userId.trim();
    if (trimmed.length === 0 || trimmed === "guest") {
        return;
    }
    storageServiceImplementation.setItem(STORAGE_OWNER_USER_ID_KEY, trimmed);
};

export const clearStoredStorageOwnerUserId = (): void => {
    storageServiceImplementation.removeItem(STORAGE_OWNER_USER_ID_KEY);
};

export const USER_SCOPED_LOCAL_STORAGE_KEYS: ReadonlyArray<string> = [
    STUDENT_SCHEDULE_STORAGE_KEY,
    "ahademy:studio-flashcards:v1",
    "ahademy:studio-quiz-attempts:v1",
    "ahademy:community-state:v1",
    "ahademy:exam-answer-proposals:v1",
    "ahademy:application-reactions:v2",
    "ahademy:student-progress:v1",
    "ahademy:awarded-proposal-vote-xp-ids:v1",
    "ahademy:published-concepts:v1",
    "ahademy:published-exam:v1",
    "ahademy:published-exam-catalog:v1",
    "ahademy:preferences:applications-view-mode:v1",
    "ahademy:applications-view-mode:v1"
];

export const USER_SCOPED_LOCAL_STORAGE_PREFIXES: ReadonlyArray<string> = [
    "ahademy:mindmap:concept:",
    "ahademy:whiteboard:concept:",
    "ahademy:whiteboard:exam:",
    "ahademy:preferences:",
    "ahademy:applications-view-mode:"
];

export const USER_SCOPED_IDB_STORES: ReadonlyArray<{
    readonly dbName: string;
    readonly storeName: string;
}> = [
    {
        dbName: "ahademy-preferences-db",
        storeName: "ui-preferences"
    }
];

export const clearUserScopedIdbStores = (): void => {
    if (!isBrowserIndexedDbAvailable()) {
        return;
    }
    for (const { dbName, storeName } of USER_SCOPED_IDB_STORES) {
        try {
            if (typeof globalThis.indexedDB.deleteDatabase === "function") {
                globalThis.indexedDB.deleteDatabase(dbName);
            }
            if (typeof globalThis.indexedDB.open === "function") {
                const store = createBrowserIdbStore(dbName, storeName);
                void idbClear(store).catch(() => undefined);
            }
        } catch {
            // Ignore IndexedDB unavailability or blocked store errors
        }
    }
};

export const clearUserScopedStorageManifest = (): void => {
    for (const key of USER_SCOPED_LOCAL_STORAGE_KEYS) {
        storageServiceImplementation.removeItem(key);
    }
    removeLocalStorageKeysByPrefix(USER_SCOPED_LOCAL_STORAGE_PREFIXES);
    clearUserScopedIdbStores();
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

const DYNAMIC_IMPORT_RELOAD_GUARD_PREFIX = "ahademy:dynamic-import-reload:v1:";

export const consumeDynamicImportReloadGuard = (routeKey: string): boolean => {
    if (typeof window === "undefined" || !("sessionStorage" in window)) {
        return false;
    }
    const key = DYNAMIC_IMPORT_RELOAD_GUARD_PREFIX + routeKey;
    try {
        if (window.sessionStorage.getItem(key) === "1") {
            return false;
        }
        window.sessionStorage.setItem(key, "1");
        return true;
    } catch {
        return false;
    }
};

export const clearDynamicImportReloadGuard = (routeKey: string): void => {
    if (typeof window === "undefined" || !("sessionStorage" in window)) {
        return;
    }
    const key = DYNAMIC_IMPORT_RELOAD_GUARD_PREFIX + routeKey;
    try {
        window.sessionStorage.removeItem(key);
    } catch {
        return;
    }
};
