import type { ResponsePage } from "@web/service/dtos/page";
import type { Organization } from "@web/service/models/organization";

import service from "@web/service";
import { PAGE_SIZE } from "@/constants";
import { useEffect, useState } from "react";

export function useOrganizationList() {
    // Pagination.
    const [page, setPage] = useState(0);
    const [totalPages, setTotalPages] = useState(1);
    const [totalRows, setTotalRows] = useState(0);

    // Organization list state and table status states.
    const [organizations, setOrganizations] = useState<Organization[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);

    const fetchList = async (page: number) => {
        setLoading(true);
        try {
            const resp = await service.get<ResponsePage<Organization>>(
                `/api/organization/list?page=${page}&size=${PAGE_SIZE}`,
            );

            setTotalPages(Math.max(1, resp.total_pages));
            setTotalRows(resp.total_rows);
            setOrganizations(resp.rows);
        } catch {
            setError(true);
        } finally {
            setLoading(false);
        }
    };
    useEffect(() => {
        fetchList(page);
    }, [page]);

    // Expose some helpers to update the organizations
    // instead of calling `setState` directly.
    const addOrganization = async () => {
        setPage(0);
        await fetchList(0);
    };

    const removeOrganization = async () => {
        // Minus the page when the current page is the last page,
        // and the last page has only one row of data.
        const shouldChangePage = page === totalPages - 1 && totalRows % PAGE_SIZE === 1;
        const nextPage = shouldChangePage ? page - 1 : page;

        setPage(nextPage);
        await fetchList(nextPage);
    };

    const replaceOrganization = (org: Organization) => {
        // Do the things after update server responds successfully.
        setOrganizations((prev) => {
            const next = [...prev];
            for (let i = 0; i < next.length; i++) {
                if (next[i].id === org.id) {
                    next[i] = org;
                }
            }
            return next;
        });
    };

    return {
        page,
        totalPages,
        totalRows,

        organizations,
        loading,
        error,

        setPage,
        addOrganization,
        removeOrganization,
        replaceOrganization,
    };
}
