import styles from "./index.module.css";

type FormProps = {
    children: React.ReactNode;
    onSubmit?: () => void;
};

export default function Form(props: FormProps) {
    const submit = async (e: React.SubmitEvent<HTMLFormElement>) => {
        e.preventDefault();
        props.onSubmit?.();
    };

    return <form onSubmit={submit}>{props.children}</form>;
}

type ItemProps = {
    name: string;
    label: string;
    required?: boolean;
    children: React.ReactNode;
};

Form.Item = (props: ItemProps) => {
    return (
        <div className={styles["item"]}>
            <label>
                {props.required && <span className={styles["required"]}>*</span>}
                <span>{props.label}</span>
            </label>
            {props.children}
        </div>
    );
};
