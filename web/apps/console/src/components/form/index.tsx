import { createContext, useContext, useEffect, useMemo, useRef, useSyncExternalStore } from "react";
import styles from "./index.module.css";

type FieldValue = string | number | boolean;
type Fields = Record<string, FieldValue>;

type SyncExternalStoreCallback = () => void;
type SyncExternalStoreCleanup = () => void;

// Let the caller deside the submit and validation failure events.
// Such that we don't need to change the state of the form prop
// in Form component instance then.
// It better respects React's prop immutability.
type FormFinishHandler<T extends Fields> = (values: T) => void;
type FormErrorHandler<T extends Fields> = (name: keyof T) => void;

// PERF: I'm not sure if this needs nested objects as the field values.
type FormInstance<T extends Fields> = {
    get<K extends keyof T>(key: K): T[K];
    set<K extends keyof T>(key: K, value: T[K]): void;
    register: (key: keyof T, isRequired: boolean) => SyncExternalStoreCleanup;
    subscribe: (cb: SyncExternalStoreCallback) => SyncExternalStoreCleanup;
    submit: (onFinish?: FormFinishHandler<T>, onError?: FormErrorHandler<T>) => void;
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

// Context cannot have a generic type.
type AnyFormInstance = {
    get(key: string): unknown;
    set(key: string, value: unknown): void;
    register: (key: string, isRequired: boolean) => SyncExternalStoreCleanup;
    subscribe: (cb: SyncExternalStoreCallback) => SyncExternalStoreCleanup;
    submit: (onFinish?: FormFinishHandler<any>, onError?: FormErrorHandler<any>) => void;
};
const FormContext = createContext<AnyFormInstance | null>(null);
// So we create a erased context type and a typed hook.
function useFormContext<T extends Fields>() {
    return useContext(FormContext) as FormInstance<T>;
}

function createForm<T extends Fields>(): FormInstance<T> {
    const values = {} as T;
    const listeners = new Set<SyncExternalStoreCallback>();
    const required = new Set<keyof T>();

    const api: FormInstance<T> = {
        get(key) {
            return values[key];
        },
        set(key, value) {
            values[key] = value;
            listeners.forEach((cb) => cb());
        },

        register(key, isRequired) {
            if (isRequired) required.add(key);
            return () => required.delete(key);
        },
        subscribe(cb) {
            listeners.add(cb);
            return () => listeners.delete(cb);
        },
        submit(onFinish, onError) {
            for (const key of required) {
                if (values[key] === null || values[key] === undefined || values[key] === "") {
                    onError?.(key);
                    return;
                }
            }
            onFinish?.({ ...values });
        },
    };

    return api;
}

function useForm<T extends Fields>() {
    const form = useRef<FormInstance<T>>(null);
    if (!form.current) form.current = createForm<T>();
    return form.current;
}

type FormProps<T extends Fields> = {
    form?: FormInstance<T>;
    children: React.ReactNode;
};

function Form<T extends Fields>(props: FormProps<T>) {
    const form = useMemo(() => props.form ?? createForm<T>(), []);
    return (
        <FormContext.Provider value={form}>
            <form
                className={styles["form"]}
                onSubmit={(e) => {
                    e.preventDefault();
                    // PERF: we can submit the form by form itself.
                }}>
                {props.children}
            </form>
        </FormContext.Provider>
    );
}

type FormItemProps<T extends FieldValue> = {
    name: string;
    label: string;
    inputType: React.HTMLInputTypeAttribute;
    initialValue: T;
    required?: boolean;
};

function FormItem<T extends FieldValue>(props: FormItemProps<T>) {
    const form = useFormContext();
    const field =
        useSyncExternalStore(form.subscribe, () => form.get(props.name)) ?? props.initialValue;

    // Set up the requried fields validation.
    const requiredRef = useRef(!!props.required);
    useEffect(() => {
        // Set the form with the initial value makes sure
        // there is the property of this field in the form data.
        form.set(props.name, field);
        form.register(props.name, requiredRef.current);
    }, [form, props.name]);

    // Helper for ensuring the boolean and the string/number field type.
    const isCheckbox = (f: FieldValue): f is boolean => {
        return props.inputType === "checkbox";
    };

    return (
        <label className={styles["item"]}>
            <p>
                {props.required && <span className={styles["required"]}>*</span>}
                <span>{props.label}</span>
            </p>

            {
                // Distinguish the checkbox type and the other input type.
                // PERF: maybe there are more specific input types need to be set.
                isCheckbox(field) ? (
                    <input
                        type="checkbox"
                        checked={field}
                        onChange={(e) => form.set(props.name, e.target.checked)}
                    />
                ) : (
                    <input
                        type={props.inputType}
                        value={field}
                        onChange={(e) => form.set(props.name, e.target.value)}
                    />
                )
            }
        </label>
    );
}

Form.Item = FormItem;
Form.useForm = useForm;
export default Form;
