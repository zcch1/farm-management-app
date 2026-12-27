import type { Organization } from "@web/service/models/organization";
import type { User } from "@web/service/models/user";

import { create } from "zustand";

type UserState = {
    user: User | null;
    organization: Organization | null;
};

type UserActions = {
    setUser: (user: User, organization?: Organization) => void;
    clear: () => void;
};

export const useUserStore = create<UserState & UserActions>((set) => ({
    user: null,
    organization: null,

    setUser: (user, organization) => set(() => ({ user, organization })),
    clear: () => set(() => ({ user: null, organization: null })),
}));
