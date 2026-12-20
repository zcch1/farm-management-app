import type { Fields, FormInstance } from "./types";

import { useMemo } from "react";
import { createForm, FormContext } from "./context";
import { FormItem } from "./item";
import { useForm } from "./context";

import styles from "./index.module.css";

type FormProps<T extends Fields> = {
    form?: FormInstance<T>;
    children: React.ReactNode;
};

export function Form<T extends Fields>(props: FormProps<T>) {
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

Form.Item = FormItem;
Form.useForm = useForm;
export default Form;
