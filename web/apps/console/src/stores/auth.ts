import type { User } from "@web/service/models/user";

import { create } from "zustand";

type UserState = {
    user: User | null;
};

type UserActions = {
    setUser: (user: User) => void;
    clearUser: () => void;
};

export const useUserStore = create<UserState & UserActions>((set) => ({
    user: null,

    setUser: (user: User) => set(() => ({ user })),
    clearUser: () => set(() => ({ user: null })),
}));
