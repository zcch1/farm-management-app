import { NavLink, Outlet, useNavigate } from "react-router";
import { appRoutes } from "@/routes";

import styles from "./index.module.css";
import service from "@web/service";
import { useUserStore } from "@/stores/auth";
import { SquareArrowRightExit } from "lucide-react";

export default function Layout() {
    return (
        <main className={styles["layout_main"]}>
            <Sidebar />

            <section className={styles["app"]}>
                <Outlet />
            </section>
        </main>
    );
}

const AVATAR_URI = "https://assets.devcham.xyz/avatar-foreigner.png";
const LOGO_URI = "https://assets.devcham.xyz/farmap-logo-white.jpeg";

function Sidebar() {
    const navigate = useNavigate();
    const user = useUserStore((state) => state.user);

    const clearUser = useUserStore((state) => state.clearUser);

    return (
        <section className={styles["sidebar"]}>
            <section className={styles["nav"]}>
                <header>
                    <img src={LOGO_URI} />
                </header>

                <ul>
                    {appRoutes.map((r) => (
                        <NavLink
                            key={r.handle.nav}
                            to={r.handle.nav}
                            className={({ isActive }) =>
                                [styles["navlink"], isActive ? styles["active"] : ""].join(" ")
                            }>
                            {r.handle.icon}
                            <span>{r.handle.label}</span>
                        </NavLink>
                    ))}
                </ul>
            </section>

            <footer>
                <div className={styles["profile"]}>
                    <img
                        src={AVATAR_URI}
                        onClick={() => {
                            // TODO: enter the user profile?
                            // Or do some other things.
                        }}
                    />
                    {/** TODO: hide the username and email with elipsis */}
                    <div className={styles["info"]}>
                        <span>{user?.name ?? "--"}</span>
                        <span>{user?.email ?? "--"}</span>
                    </div>
                </div>

                <button
                    onClick={() => {
                        service
                            .post("/api/auth/logout", {
                                kind: "empty",
                            })
                            .finally(() => {
                                clearUser();
                                navigate("/login");
                            });
                    }}>
                    <SquareArrowRightExit />
                    <span>Sign Out</span>
                </button>
            </footer>
        </section>
    );
}
