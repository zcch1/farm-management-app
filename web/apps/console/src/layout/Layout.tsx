import { Outlet } from "react-router";

import styles from "./index.module.css";
import Titlebar from "./Titlebar";

export default function Layout() {
    return (
        <main className={styles["layout_main"]}>
            {/* <Sidebar /> */}
            <Titlebar />

            <section className={styles["app"]}>
                <Outlet />
            </section>
        </main>
    );
}
