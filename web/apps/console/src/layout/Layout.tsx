import { NavLink, Outlet, useNavigate } from "react-router";
import { appRoutes } from "@/routes";

import styles from "./index.module.css";
import service from "@web/service";

export default function Layout() {
    const navigate = useNavigate();

    return (
        <main className={styles["layout_main"]}>
            <div className={styles["nav"]}>
                <section className={styles["nav_group"]}>
                    <header>
                        <span>Icon</span>
                        <span>open</span>
                    </header>

                    <ul>
                        {appRoutes.map((r) => (
                            <NavLink
                                key={r.handle.nav}
                                to={r.handle.nav}
                                className={({ isActive }) =>
                                    [styles["navlink"], isActive ? styles["active"] : ""].join(" ")
                                }>
                                <span>{r.handle.label}</span>
                            </NavLink>
                        ))}
                    </ul>
                </section>

                <section className={styles["profile"]}>
                    <span>profile</span>

                    <button
                        onClick={() => {
                            service
                                .post("/api/auth/logout", {
                                    kind: "empty",
                                })
                                .then(() => navigate("/login"));
                        }}>
                        Log Out
                    </button>
                </section>
            </div>

            <footer>
                <Outlet />
            </footer>
        </main>
    );
}
