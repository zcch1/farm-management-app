import type { ResponsePage } from "@web/service/dtos/page";
import type { User, UserRole } from "@web/service/models/user";

import service from "@web/service";
import { PAGE_SIZE } from "@/constants";
import { UNDEFINED_OID } from "@/constants/errors";
import { useEffect, useState } from "react";

type UserListRole = Extract<UserRole, "USER" | "COLLECTOR">;

export function useUserList(oid?: string, role: UserListRole = "USER") {
    // Pagination.
    const [page, setPage] = useState(0);
    const [totalPages, setTotalPages] = useState(1);
    const [totalRows, setTotalRows] = useState(0);

    // User list state and table status states.
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);

    const fetchList = async (page: number) => {
        setLoading(true);
        try {
            let path: string;
            if (role === "COLLECTOR") {
                path = `/api/user/collector/list?page=${page}&size=${PAGE_SIZE}`;
            } else {
                if (!oid) throw new Error(UNDEFINED_OID);
                path = `/api/user/list?oid=${oid}&page=${page}&size=${PAGE_SIZE}`;
            }

            const resp = await service.get<ResponsePage<User>>(path);

            setTotalPages(Math.max(1, resp.total_pages));
            setTotalRows(resp.total_rows);
            setUsers(resp.rows);
        } catch {
            setError(true);
        } finally {
            setLoading(false);
        }
    };
    useEffect(() => {
        const load = async () => await fetchList(0);
        load();
    }, []);

    // Expose some helpers to update the users
    // instead of calling `setState` directly.
    const addUser = async () => {
        setPage(0);
        await fetchList(0);
    };

    const removeUser = async () => {
        // Minus the page when the current page is the last page,
        // and the last page has only one row of data.
        const shouldChangePage = page === totalPages - 1 && totalRows % PAGE_SIZE === 1;
        const nextPage = Math.max(0, shouldChangePage ? page - 1 : page);

        setPage(nextPage);
        await fetchList(nextPage);
    };

    const replaceUser = async () => {
        await fetchList(page);
    };

    return {
        page,
        totalPages,
        totalRows,

        users,
        loading,
        error,

        setPage,
        addUser,
        removeUser,
        replaceUser,
    };
}
