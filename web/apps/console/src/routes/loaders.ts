import type { User } from "@web/service/models/user";

import { useUserStore } from "@/stores/auth";
import service from "@web/service";

import { redirect } from "react-router";

export async function checkAuth() {
    const { setUser, clearUser } = useUserStore.getState();

    try {
        const resp = await service.get<User>("/api/user/me");
        setUser(resp);
        console.log(useUserStore.getState());
    } catch (e) {
        const needRedirect = e instanceof TypeError || e === 401;
        if (needRedirect) {
            clearUser();
            throw redirect("/login");
        }
    }
}

export async function checkGuest() {
    const { user, setUser, clearUser } = useUserStore.getState();

    if (user) {
        throw redirect("/");
    }

    let resp: User;
    try {
        resp = await service.get<User>("/api/user/me");
    } catch {
        clearUser();
        return;
    }

    if (resp) setUser(resp);
    throw redirect("/");
}
