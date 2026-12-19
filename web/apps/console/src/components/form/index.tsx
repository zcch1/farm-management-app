import {
    createContext,
    useContext,
    useEffect,
    useMemo,
    useRef,
    useState,
    useSyncExternalStore,
} from "react";
import styles from "./index.module.css";

type FieldValue = string | number | boolean;
type Fields = Record<string, FieldValue>;

type SyncExternalStoreCallback = () => void;
type SyncExternalStoreCleanup = () => void;

// PERF: I'm not sure if this needs nested objects as the field values.
type FormInstance<T extends Fields> = {
    get: <K extends keyof T>(key: K) => T[K];
    set: <K extends keyof T>(key: K, value: T[K]) => void;

    register: (key: keyof T, isRequired: boolean) => SyncExternalStoreCleanup;
    subscribe: (cb: SyncExternalStoreCallback) => SyncExternalStoreCleanup;
    submit: () => void;
    onFinish?: (values: T) => void;
    onError?: (name: keyof T) => void;
};

// Context cannot have a generic type.
type AnyFormInstance = FormInstance<any>;
const FormContext = createContext<AnyFormInstance | null>(null);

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
        submit() {
            for (const key of required) {
                if (values[key] === null || values[key] === undefined || values[key] === "") {
                    api.onError?.(key);
                    return;
                }
            }
            api.onFinish?.({ ...values });
        },
    };

    return api;
}

function useForm<T extends Fields>() {
    const [form] = useState(createForm<T>());
    return form;
}

type FormProps<T extends Fields> = {
    form?: FormInstance<T>;
    children: React.ReactNode;
    onFinish?: (fields: T) => void;
    onError?: (name: keyof T) => void;
};

function Form<T extends Fields>(props: FormProps<T>) {
    const form = useMemo(() => props.form ?? createForm(), []);
    useEffect(() => {
        // Error: This value cannot be modified
        // Modifying component props or hook arguments is not allowed. Consider using a local variable instead.
        // /Users/qdq/projects/farm-management-app/web/apps/console/src/components/form/index.tsx:81:5
        //   79 |     const form = props.form ?? createForm();
        // > 81 |     form.onFinish = props.onFinish;
        //      |     ^^^^ value cannot be modified
        //   82 |
        //   83 |     return (
        //   84 |         <FormContext.Provider value={form}></FormContext.Provider>
        form.onFinish = props.onFinish;
        form.onError = props.onError;
    }, []);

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
    const form = useContext(FormContext)!;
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

    return (
        <label className={styles["item"]}>
            <p>
                {props.required && <span className={styles["required"]}>*</span>}
                <span>{props.label}</span>
            </p>

            {
                // Distinguish the checkbox type and the other input type.
                // PERF: maybe there are more specific input types need to be set.
                props.inputType === "checkbox" ? (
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
