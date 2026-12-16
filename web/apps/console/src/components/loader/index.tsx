import { LoaderCircle } from "lucide-react";
import styles from "./index.module.css";

export default function Loader() {
    return <LoaderCircle className={styles["loader"]} />;
}
