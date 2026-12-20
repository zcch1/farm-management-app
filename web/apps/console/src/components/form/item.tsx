import type { FieldValue } from "./types";

import { useEffect, useSyncExternalStore } from "react";
import { useFormContext } from "./context";

import styles from "./index.module.css";

// type FormItemRules = {
//     required?: boolean;
//     min?: number;
//     max?: number;
// };
type FormItemProps<T extends FieldValue> = {
    name: string;
    label: string;
    initialValue: T;
    // rule?: FormItemRules;
    required?: boolean;
};

export function FormItem<T extends FieldValue>(props: FormItemProps<T>) {
    const form = useFormContext();
    const field =
        useSyncExternalStore(form.subscribe, () => form.get(props.name)) ?? props.initialValue;
    const hasError = useSyncExternalStore(form.subscribe, () => form.hasError(props.name)) ?? false;

    useEffect(() => {
        // Set the form with the initial value makes sure
        // there is the property of this field in the form data.
        form.set(props.name, props.initialValue);
        return form.register(props.name, !!props.required);
    }, [form, props.name]);

    return (
        <label className={[styles["item"], hasError && styles["error"]].join(" ")}>
            <p>
                {props.required && <span className={styles["required"]}>*</span>}
                <span>{props.label}</span>
            </p>

            {/** PERF: maybe there are more specific input types need to be set. */}
            {/** But now I'll just keep the text input 'cause it's simple. */}
            {/** And the correct way is to use a children property for the content.*/}
            <input
                type="text"
                value={field}
                onChange={(e) => form.set(props.name, e.target.value)}
            />
        </label>
    );
}
