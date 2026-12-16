import styles from "./index.module.css";

type Props = {
    children: React.ReactNode;
    onSubmit: () => void;
};

export default function Form(props: Props) {
    const submit = async (e: React.SubmitEvent<HTMLFormElement>) => {
        e.preventDefault();
        props.onSubmit();
    };

    return <form onSubmit={submit}></form>;
}
