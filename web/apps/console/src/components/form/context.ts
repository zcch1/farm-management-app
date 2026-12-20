import type { Fields, FormInstance, AnyFormInstance, SyncExternalStoreCallback } from "./types";
import { createContext, useContext, useRef } from "react";

export const FormContext = createContext<AnyFormInstance | null>(null);
// Context cannot have a generic type,
// so let's create a erased context type and a typed hook.
export function useFormContext<T extends Fields>() {
    return useContext(FormContext) as FormInstance<T>;
}

export function createForm<T extends Fields>(): FormInstance<T> {
    const values = {} as T;
    const listeners = new Set<SyncExternalStoreCallback>();

    // Validation.
    const required = new Set<keyof T>();
    const errors = new Set<keyof T>();

    const api: FormInstance<T> = {
        get(name) {
            return values[name];
        },
        set(name, value) {
            values[name] = value;
            errors.delete(name);
            listeners.forEach((cb) => cb());
        },

        hasError(name) {
            return errors.has(name);
        },

        register(name, isRequired) {
            if (isRequired) required.add(name);
            return () => required.delete(name);
        },
        subscribe(cb) {
            listeners.add(cb);
            return () => listeners.delete(cb);
        },
        submit(onFinish) {
            errors.clear();
            let invalid = false;
            for (const name of required) {
                // PERF: more form validations.
                if (isEmpty(values, name)) {
                    errors.add(name);
                    invalid = true;
                }
            }
            listeners.forEach((fn) => fn());
            if (invalid) return;
            onFinish?.({ ...values });
        },
    };

    return api;
}

export function useForm<T extends Fields>() {
    const form = useRef<FormInstance<T>>(null);
    if (!form.current) form.current = createForm<T>();
    return form.current;
}

function isEmpty<T extends Fields>(value: T, name: keyof T) {
    return value[name] === null || value[name] === undefined || value[name] === "";
}
