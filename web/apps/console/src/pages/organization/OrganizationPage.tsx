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
    const [totalOrganization, setTotalOrganization] = useState(0);
    const [loadingOrganizationList, setLoadingOrganizationList] = useState(true);

    // Pagination.
    const [page, setPage] = useState(0);
    const [totalPage, setTotalPage] = useState(0);

    const fetchList = async (page: number) => {
        try {
            // TODO: add page to the api.
            const resp = await service.get<Organization[]>("/api/organization/list");
            // const resp = await service.get<Organization[]>(`/api/organization/list?page=${page}&size={PAGE_SIZE}`);

            setOrganizationList(resp);
            setTotalOrganization(45);
            // TODO: add a DTO to handle the pagination fields.
            setTotalPage(1);
        } catch {
        } finally {
            setLoadingOrganizationList(false);
        }
    };

    // Select the list items.
    const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

    useEffect(() => {
        fetchList(page);
    }, [page]);

    return (
        <main className={styles["organization"]}>
            <h2>Organizations</h2>

            <div className={styles["table"]}>
                <Table
                    cols={organizationTableColumns}
                    rows={organizationList}
                    totalItem={totalOrganization}
                    page={page}
                    totalPage={totalPage}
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
