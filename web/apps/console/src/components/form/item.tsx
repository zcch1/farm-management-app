import type { FieldValue, FormItemRules, FormItemInputType } from "./types";

import { useEffect, useSyncExternalStore } from "react";
import { useFormContext } from "./context";

import styles from "./index.module.css";

type FormItemProps<T extends FieldValue> = {
    name: string;
    label: string;
    initialValue?: T;
    rules?: FormItemRules;
    type?: FormItemInputType;
    // Render a select when options are provided.
    options?: readonly string[];
};

export function FormItem<T extends FieldValue>(props: FormItemProps<T>) {
    const form = useFormContext();
    const field =
        useSyncExternalStore(form.subscribe, () => form.get(props.name)) ??
        props.initialValue ??
        "";
    const hasError = useSyncExternalStore(form.subscribe, () => form.hasError(props.name)) ?? false;

    useEffect(() => {
        return form.register(props.name, props.initialValue ?? "", props.rules ?? {});
    }, [form, props.name, props.initialValue, props.rules]);

    return (
        <label className={[styles["item"], hasError && styles["error"]].join(" ")}>
            <p>
                {props.rules?.required && <span className={styles["required"]}>*</span>}
                <span>{props.label}</span>
            </p>

            {props.options ? (
                <select value={field} onChange={(e) => form.set(props.name, e.target.value)}>
                    {props.options.map((option) => (
                        <option key={option} value={option}>
                            {option}
                        </option>
                    ))}
                </select>
            ) : (
                <input
                    type={props.type ?? "text"}
                    value={field}
                    onChange={(e) => form.set(props.name, e.target.value)}
                />
            )}
        </label>
    );
}
