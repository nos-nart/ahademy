import { Effect, Layer } from "effect";
import { StorageService } from "@ahademy/domain";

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

export const StorageServiceLive = Layer.succeed(
    StorageService,
    StorageService.of({
        getItem: (key) => Effect.sync(() => storageServiceImplementation.getItem(key)),
        setItem: (key, value) => Effect.sync(() => storageServiceImplementation.setItem(key, value)),
        removeItem: (key) => Effect.sync(() => storageServiceImplementation.removeItem(key)),
    })
);
