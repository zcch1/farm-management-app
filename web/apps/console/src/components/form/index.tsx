import {
    createContext,
    useContext,
    useEffect,
    useRef,
    useState,
    useSyncExternalStore,
} from "react";
import styles from "./index.module.css";

// TODO: add the initial values.
// FIX: so many any types.
type Fields = Record<string, any>;
type FormInstance<T extends Fields> = {
    get: <K extends keyof T>(key: K) => T[K];
    set: <K extends keyof T>(key: K, value: T[K]) => void;
    getFieldValues: () => T;

    register: <K extends keyof T>(key: K, isRequired: boolean) => () => void;
    subscribe: (cb: any) => () => void;
    submit: () => void;
    onFinish?: (values: T) => void;
};

function createForm<T extends Fields>(): FormInstance<T> {
    const values = {} as T;
    const listeners = new Set<any>();
    const required = new Set<keyof T>();

    const api: FormInstance<T> = {
        get(key) {
            return values[key];
        },
        set(key, value) {
            values[key] = value;
            listeners.forEach((cb) => cb());
        },
        getFieldValues() {
            return values;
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
            // FIX: the required set is empty??
            console.log(required);
            for (const key of required) {
                if (values[key] === null || values[key] === undefined || values[key] === "") {
                    console.log(`[INFO] missing required field ${key as string}.`);
                    return;
                }
            }
            api.onFinish?.({ ...values });
        },
    };

    return api;
}

// FIX: there is no generic type can be provided.
const FormContext = createContext<FormInstance | null>(null);

function useForm<T extends Fields>() {
    const [form] = useState(createForm<T>());
    return form;
}

type FormProps<T extends Fields> = {
    form?: FormInstance<T>;
    children: React.ReactNode;
    onFinish?: (fields: T) => void;
};

function Form<T extends Fields>(props: FormProps<T>) {
    const form = props.form ?? createForm();
    // FIX:
    // Error: This value cannot be modified
    // Modifying component props or hook arguments is not allowed. Consider using a local variable instead.
    // /Users/qdq/projects/farm-management-app/web/apps/console/src/components/form/index.tsx:81:5
    //   79 |     const form = props.form ?? createForm();
    //   80 |     // TODO:
    // > 81 |     form.onFinish = props.onFinish;
    //      |     ^^^^ value cannot be modified
    //   82 |
    //   83 |     return (
    //   84 |         <FormContext.Provider value={form}></FormContext.Provider>
    form.onFinish = props.onFinish;

    return (
        <FormContext.Provider value={form}>
            <form
                className={styles["form"]}
                onSubmit={(e) => {
                    e.preventDefault();
                    console.log("FORM SUBMIT");
                }}
            >
                {props.children}
            </form>
        </FormContext.Provider>
    );
}

type FormItemProps = {
    name: string;
    label: string;
    // TODO: initial value.
    // initialValue: string;
    required?: boolean;
};

function FormItem(props: FormItemProps) {
    const form = useContext(FormContext)!;
    const field = useSyncExternalStore(form.subscribe, () => form.get(props.name)) ?? "";

    // Set up the requried fields validation.
    const requiredRef = useRef(!!props.required);
    useEffect(() => form.register(props.name, requiredRef.current), [form, props.name]);

    return (
        <label className={styles["item"]}>
            <p>
                <span className={styles["required"]}>*</span>
                <span>{props.label}</span>
            </p>

            {/** PERF: we just keep the children as <input> by default, */}
            {/** and don't provide the ability to the other form elements. */}
            {/** Keep it simple untill we need the advanced features. */}
            <input
                type="text"
                value={field}
                onChange={(e) => form.set(props.name, e.target.value)}
            />
        </label>
    );
}

Form.Item = FormItem;
Form.useForm = useForm;
export default Form;
