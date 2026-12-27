import type { ResponseMe } from "@web/service/dtos/user";

import service from "@web/service";
import { useUserStore } from "@/stores/auth";
import { redirect } from "react-router";

export async function checkAuth() {
    const { setUser, clear } = useUserStore.getState();

    try {
        const resp = await service.get<ResponseMe>("/api/user/me");
        setUser(resp.user, resp.organization);
    } catch (e) {
        const needRedirect = e instanceof TypeError || e === 401;
        if (needRedirect) {
            clear();
            throw redirect("/login");
        }
    }
}

export async function checkGuest() {
    const { user, setUser, clear } = useUserStore.getState();

    if (user) {
        throw redirect("/");
    }

    let resp: ResponseMe;
    try {
        resp = await service.get<ResponseMe>("/api/user/me");
    } catch {
        clear();
        return;
    }

    if (resp) setUser(resp.user, resp.organization);
    throw redirect("/");
}
