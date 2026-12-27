import service from "@web/service";
import { useUserStore } from "@/stores/auth";
import { useNavigate } from "react-router";
import { SquareArrowRightExit } from "lucide-react";

import styles from "./index.module.css";

// const AVATAR_URI = "https://assets.devcham.xyz/avatar-foreigner.png";
// const LOGO_URI = "https://assets.devcham.xyz/farmap-logo-white.jpeg";

export default function Titlebar() {
    const navigate = useNavigate();

    const user = useUserStore((state) => state.user);
    const clearUserStore = useUserStore((state) => state.clear);

    const logout = () => {
        service
            .post("/api/auth/logout", {
                kind: "empty",
            })
            .finally(() => {
                clearUserStore();
                navigate("/login");
            });
    };

    return (
        <header className={styles["titlebar"]}>
            {/* <img src={LOGO_URI} /> */}
            <strong># FARMAP</strong>

            <div className={styles["profile"]}>
                <div className={styles["info"]}>
                    <span>{user?.name ?? "--"}</span>
                    <span> | </span>
                    <span>[{user?.email ?? "--"}]</span>
                </div>

                {/* <img src={AVATAR_URI} /> */}
                <button onClick={logout}>
                    <SquareArrowRightExit />
                </button>
            </div>
        </header>
    );
}
