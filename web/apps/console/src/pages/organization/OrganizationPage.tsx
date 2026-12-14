import type { ResponsePage } from "@web/service/dtos/responses/page";
import type { Organization } from "@web/service/models/organization";

import { useEffect, useState } from "react";

import service from "@web/service";
import Table from "@/components/table/Table";

import { organizationTableColumns } from "./columns";

import styles from "./index.module.css";

const PAGE_SIZE = 20;

export default function OrganizationPage() {
    // TODO: hover to show the whole name, location and time.
    // TODO: backend pagination.
    const [organizationList, setOrganizationList] = useState<Organization[]>([]);
    const [loadingOrganizationList, setLoadingOrganizationList] = useState(true);

    // Pagination.
    const [page, setPage] = useState(0);
    const [totalPages, setTotalPages] = useState(0);
    const [totalRows, setTotalRows] = useState(0);

    const fetchList = async (page: number, size: number) => {
        try {
            const resp = await service.get<ResponsePage<Organization>>(
                `/api/organization/list?page=${page}&size=${size}`,
            );

            setTotalPages(resp.total_pages);
            setTotalRows(resp.total_rows);
            setOrganizationList(resp.rows);
        } catch {
        } finally {
            setLoadingOrganizationList(false);
        }
    };

    // Select the list items.
    const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

    useEffect(() => {
        fetchList(page, PAGE_SIZE);
        setSelectedIds(new Set());
    }, [page]);

    return (
        <main className={styles["organization"]}>
            <h2>Organizations</h2>

            <div className={styles["table"]}>
                <Table
                    cols={organizationTableColumns}
                    rows={organizationList}
                    totalRows={totalRows}
                    page={page}
                    totalPages={totalPages}
                    pageSize={PAGE_SIZE}
                    onPageChange={setPage}
                    selectable
                    selectedIds={selectedIds}
                    onSelectionChange={setSelectedIds}
                    loading={loadingOrganizationList}
                    loadingFallback={<div>Loading...</div>}
                    emptyFallback={<div>Nothing Found</div>}
                />
            </div>
        </main>
    );
}
