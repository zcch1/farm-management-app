import styles from "./index.module.css";

type ButtonType = "primary" | "success" | "warning" | "danger";
type HtmlButtonType = "button" | "submit";

type Props = {
    type?: ButtonType;
    htmlType?: HtmlButtonType;
    disabled?: boolean;

    children: React.ReactNode;
    onClick?: () => void;
};

export default function Button(props: Props) {
    return (
        <button
            className={[styles["button"], styles[props.type ?? "primary"]].join(" ")}
            type={props.htmlType ?? "button"}
            disabled={props.disabled}
            onClick={props.onClick}
        >
            {props.children}
        </button>
    );
}
