import { UNDEFINED_OID } from "@/constants/errors";
import service from "@web/service";
import type { User } from "@web/service/models/user";

import { useEffect, useState } from "react";

export function useOrganizationAdmin(oid?: string) {
    const [admin, setAdmin] = useState<User | null>();
    const [loading, setLoading] = useState(false);

    const fetchAdmin = async () => {
        setLoading(true);

        try {
            if (!oid) throw new Error(UNDEFINED_OID);

            const resp = await service.get<User>(`/api/organization/${oid}/admin`);
            setAdmin(resp);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const load = async () => {
            await fetchAdmin();
        };
        load();
    }, []);

    return { admin, loading, fetchAdmin };
}
