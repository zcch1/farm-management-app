import type { ResponsePage } from "@web/service/dtos/page";
import type { User } from "@web/service/models/user";

import service from "@web/service";
import { PAGE_SIZE } from "@/constants";
import { useEffect, useState } from "react";
import { useParams } from "react-router";

export function useUserList() {
    const { oid } = useParams();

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
            if (!oid) throw new Error("undefined oid");

            const resp = await service.get<ResponsePage<User>>(
                `/api/user/list?oid=${oid}&page=${page}&size=${PAGE_SIZE}`,
            );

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
        fetchList(page);
    }, [page]);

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
        const nextPage = shouldChangePage ? page - 1 : page;

        setPage(nextPage);
        await fetchList(nextPage);
    };

    const replaceUser = (user: User) => {
        // Do the things after update server responds successfully.
        setUsers((prev) => {
            const next = [...prev];
            for (let i = 0; i < next.length; i++) {
                if (next[i].id === user.id) {
                    next[i] = user;
                }
            }
            return next;
        });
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
