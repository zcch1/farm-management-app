// PERF: how could the input value be number?
export type FieldValue = string;
export type Fields = Record<string, FieldValue>;

export type SyncExternalStoreCallback = () => void;
export type SyncExternalStoreCleanup = () => void;

// Let the caller deside the submit and validation failure events.
// Such that we don't need to change the state of the form prop
// in Form component instance then.
// It better respects React's prop immutability.
export type FormFinishHandler<T extends Fields> = (values: T) => void;

export type FormItemRules = {
    required?: boolean;
    min?: number;
    max?: number;
};

export type FormItemInputType = "text" | "password" | "email";

// PERF: I'm not sure if this needs nested objects as the field values.
export type FormInstance<T extends Fields> = {
    get<K extends keyof T>(name: K): T[K];
    set<K extends keyof T>(name: K, value: T[K]): void;
    cleanup: () => void;

    register<K extends keyof T>(
        name: K,
        value: T[K],
        rules: FormItemRules,
    ): SyncExternalStoreCleanup;
    hasError: (name: keyof T) => boolean;

    subscribe: (cb: SyncExternalStoreCallback) => SyncExternalStoreCleanup;
    submit: (onFinish?: FormFinishHandler<T>) => void;
};

// NOTE: because of the contravariance of an arrow function type,
// we cannot assign the `FormInstance` to the `AnyFormInstance`
// while the `get` and the `set` is a function property type.

// NOTE: the parameter type `T[K]` is narrower than `unknown`,
// and you cannot assign a narrower parameter typed function
// to a broader paramter typed function.

// NOTE: method function type is bivariant out of the historical reason,
// and ts compiler cannot ensure the safety of this kind of type.
// This means the function is accepting both
// the narrower and broader parameter types.

export type AnyFormInstance = {
    get(name: string): unknown;
    set(name: string, value: unknown): void;
    cleanup: () => void;

    register(name: string, value: unknown, rules: FormItemRules): SyncExternalStoreCleanup;
    hasError: (name: string) => boolean;

    subscribe: (cb: SyncExternalStoreCallback) => SyncExternalStoreCleanup;
    submit: (onFinish?: FormFinishHandler<any>) => void;
};
