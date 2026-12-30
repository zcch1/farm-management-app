import type { ResponseMe } from "@web/service/dtos/user";
import type { RequestAuthLogin } from "@web/service/dtos/auth";

import { useState } from "react";

import service from "@web/service";

import styles from "./index.module.css";
import { useNavigate } from "react-router";
import { useUserStore } from "@/stores/auth";

type InputKind = "email" | "password";

const ERROR_PROMPTS = {
    NO_EMAIL: "PLEASE PROVIDE EMAIL",
    NO_PASSWORD: "PLEASE PROVIDE PASSWORD",
    WRONG_PASSWORD: "WRONG EMAIL OR PASSWORD",
    INTERNAL_ERROR: "INTERNAL ERROR",
    // PERF: maybe we should distinguish the disconnected
    // and the connection refused?
    NETWORK_ERROR: "NETWORK ERROR",
};

export default function LoginPage() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [errorPrompt, setErrorPrompt] = useState("");

    const handleInput = (kind: InputKind, e: React.ChangeEvent<HTMLInputElement>) => {
        setErrorPrompt("");

        const value = e.target.value;
        switch (kind) {
            case "email":
                setEmail(value);
                return;
            case "password":
                setPassword(value);
                return;
        }
    };

    // TODO: count the login times, only allow the user
    // to login for 3 times within 5 minutes.

    // Set the user store with login request.
    // And the user store would be used for checking
    // the auth when changing the route paht.
    const { setUser } = useUserStore();
    const navigate = useNavigate();
    const login = async (e: React.SubmitEvent<HTMLFormElement>) => {
        e.preventDefault();

        const formdata = new FormData(e.target);
        const email = formdata.get("email") as string;
        const password = formdata.get("password") as string;

        if (!email) {
            setErrorPrompt(ERROR_PROMPTS.NO_EMAIL);
            return;
        }
        if (!password) {
            setErrorPrompt(ERROR_PROMPTS.NO_PASSWORD);
            return;
        }

        try {
            await service.post<RequestAuthLogin>("/api/auth/console/login", {
                body: {
                    email,
                    password,
                },
                kind: "empty",
            });

            const resp = await service.get<ResponseMe>("/api/user/me");
            setUser(resp.user, resp.organization);
            navigate("/");
        } catch (e) {
            switch (e) {
                case 401:
                    setErrorPrompt(ERROR_PROMPTS.WRONG_PASSWORD);
                    return;
                case 500:
                    setErrorPrompt(ERROR_PROMPTS.INTERNAL_ERROR);
                    return;
                default:
                    setErrorPrompt(ERROR_PROMPTS.NETWORK_ERROR);
                    return;
            }
        }
    };

    return (
        <div className={styles["container"]}>
            <h3 className={styles["title"]}>Log in to Your Account</h3>

            <form className={styles["form"]} onSubmit={login}>
                <section>
                    <label htmlFor="email">Email</label>
                    <input
                        id="email"
                        name="email"
                        type="text"
                        value={email}
                        onChange={(e) => handleInput("email", e)}
                    />
                </section>
                <section>
                    <label htmlFor="password">Password</label>
                    <input
                        id="password"
                        name="password"
                        type="password"
                        value={password}
                        onChange={(e) => handleInput("password", e)}
                    />
                </section>

                {errorPrompt.length > 0 && (
                    <div className={styles["error_prompt"]}>{errorPrompt}</div>
                )}
                <button type="submit">Log In</button>
            </form>
        </div>
    );
}
