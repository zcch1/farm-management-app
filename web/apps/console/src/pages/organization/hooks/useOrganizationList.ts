import type { ResponsePage } from "@web/service/dtos/page";
import type { Organization } from "@web/service/models/organization";

import service from "@web/service";
import { PAGE_SIZE } from "@/constants";
import { useEffect, useState } from "react";

export function useOrganizationList() {
    // Pagination.
    const [page, setPage] = useState(0);
    const [totalRows, setTotalRows] = useState(0);

    // Organization list state and table status states.
    const [organizations, setOrganizations] = useState<Organization[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);

    // Use 1 when create a new organization,
    // and -1 when delete one.
    const updateTotals = (val: 1 | -1) => {
        const nextTotalRows = totalRows + val;
        setTotalRows(nextTotalRows);
    };

    useEffect(() => {
        const fetchList = async (page: number, size: number) => {
            try {
                const resp = await service.get<ResponsePage<Organization>>(
                    `/api/organization/list?page=${page}&size=${size}`,
                );

                setTotalRows(resp.total_rows);
                setOrganizations(resp.rows);
            } catch {
                setError(true);
            } finally {
                setLoading(false);
            }
        };
        fetchList(page, PAGE_SIZE);
    }, [page]);

    // Expose some helpers to update the organizations
    // instead of calling `setOrganizations` directly.
    const addOrganization = (org: Organization) => {
        setOrganizations((prev) => {
            const next = [...prev];
            // FIX: 1. when the total row number is smaller than 20,
            // we don't pop the last value.
            // 2. when the current page is not the first page,
            // we need to go back to first page then update the list.
            next.pop();
            next.unshift(org);
            return next;
        });
        updateTotals(1);
    };

    const removeOrganization = (id: string) => {
        // Remove the target ID from the original organization list state.
        setOrganizations((prev) => {
            const next: Organization[] = [];
            for (let i = 0; i < prev.length; i++) {
                if (prev[i].id === id) continue;
                next.push(prev[i]);
            }
            return next;
        });
        // Also need to change the total rows and total pages.
        updateTotals(-1);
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
