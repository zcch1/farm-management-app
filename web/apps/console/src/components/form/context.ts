import type {
    Fields,
    FormInstance,
    AnyFormInstance,
    SyncExternalStoreCallback,
    FormItemRules,
} from "./types";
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
    const rules = new Map<keyof T, FormItemRules>();
    const errors = new Set<keyof T>();

    const emit = () => {
        listeners.forEach((cb) => cb());
    };

    const api: FormInstance<T> = {
        get(name) {
            return values[name];
        },
        set(name, value) {
            values[name] = value;
            errors.delete(name);
            emit();
        },
        cleanup() {
            Object.keys(values).forEach((k) => delete values[k]);
            emit();
        },

        register(name, value, r) {
            rules.set(name, r);
            values[name] = value;

            return () => {
                // Clean up these all closures for avoiding memory leakages.
                // But actually I don't need to worry about this.
                // Once the page (organization page) is unmounted,
                // the whole form instance is unreachable then,
                // and these closures get garbage collected.
                // And this small, simple form doesnt create
                // too much objects in the memory.
                rules.delete(name);
                errors.delete(name);
                delete values[name];
            };
        },
        hasError(name) {
            return errors.has(name);
        },

        subscribe(cb) {
            listeners.add(cb);
            return () => listeners.delete(cb);
        },
        submit(onFinish) {
            errors.clear();
            let invalid = false;

            for (const [name, r] of rules) {
                // PERF: more form validations.
                if (r.required && isEmpty(values[name])) {
                    errors.add(name);
                    invalid = true;
                }
                if (isInvalidLength(values[name], r.min, r.max)) {
                    errors.add(name);
                    invalid = true;
                }
            }

            emit();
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

type ValidatedValue = string | null | undefined;
function isEmpty(value: ValidatedValue) {
    return value === null || value === undefined || value === "";
}
function isInvalidLength(value: ValidatedValue, min: number = 0, max: number = 30) {
    if (value === null || value === undefined) return true;
    return value.length < min || value.length > max;
}
