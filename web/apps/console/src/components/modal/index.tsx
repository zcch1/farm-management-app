import Loader from "@/components/loader";
import Button from "@/components/button";

import styles from "./index.module.css";

type BaseProps = {
    isOpen: boolean;
    loading?: boolean;
    confirmable?: boolean;
    onConfirm?: () => void;
    onClose: () => void;
};
type ContentProps =
    | { title: string; children?: React.ReactNode }
    | { title?: string; children: React.ReactNode };
type Props = BaseProps & ContentProps;

export default function Modal(props: Props) {
    return (
        <div className={[styles["container"], props.isOpen && styles["open"]].join(" ")}>
            <section className={styles["panel"]}>
                {props.title && <h3>{props.title}</h3>}
                {props.children && <div className={styles["content"]}>{props.children}</div>}

                <div className={styles["actions"]}>
                    <Button onClick={() => props.onClose()}>Cancel</Button>

                    {props.confirmable && (
                        <Button onClick={() => props.onConfirm?.()} disabled={props.loading}>
                            {props.loading && <Loader />}
                            <span>Confirm</span>
                        </Button>
                    )}
                </div>
            </section>

            <section className={styles["overlay"]} onClick={() => props.onClose()}></section>
        </div>
    );
}
