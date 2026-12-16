import type { ResponsePage } from "@web/service/dtos/responses/page";
import type { Organization } from "@web/service/models/organization";

import { useEffect, useState } from "react";

import service from "@web/service";
import Table from "@/components/table/Table";

import styles from "./index.module.css";
import { getOrganizationTableColumns } from "./columns";

const PAGE_SIZE = 20;

export default function OrganizationPage() {
    // Pagination.
    const [page, setPage] = useState(0);
    const [totalPages, setTotalPages] = useState(0);
    const [totalRows, setTotalRows] = useState(0);

    const onPageChange = (nextPage: number) => {
        setPage(nextPage);
        setSelectedIds(new Set());
    };

    // TODO: hover to show the whole name, location and time.
    // Organization list state and table status states.
    const [organizationList, setOrganizationList] = useState<Organization[]>([]);
    const [loadingOrganizationList, setLoadingOrganizationList] = useState(true);
    const [errorOrganizationList, setErrorOrganizationList] = useState(false);

    useEffect(() => {
        const fetchList = async (page: number, size: number) => {
            try {
                const resp = await service.get<ResponsePage<Organization>>(
                    `/api/organization/list?page=${page}&size=${size}`,
                );

                setTotalPages(resp.total_pages);
                setTotalRows(resp.total_rows);
                setOrganizationList(resp.rows);
            } catch {
                setErrorOrganizationList(true);
            } finally {
                setLoadingOrganizationList(false);
            }
        };
        fetchList(page, PAGE_SIZE);
    }, [page]);

    // Select the list items.
    const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

    // Organization item detail operation event hooks.
    // TODO: navigate to the detail page.
    // TODO: edit modal.
    // TODO: delete modal.
    // TODO: batch edit and batch delete.
    // TODO: create an organizaiton.
    const onEnterOrganizationDetail = (id: string) => {
        console.log(`ENTER: ${id}`);
    };
    const onEditOrganization = (id: string) => {
        console.log("EDIT");
    };
    const onDeleteOrganization = async (id: string) => {
        console.log("DELETE");
    };
    const organizationTableColumns = getOrganizationTableColumns({
        onEnter: onEnterOrganizationDetail,
        onEdit: onEditOrganization,
        onDelete: onDeleteOrganization,
    });

    return (
        <main className={styles["organization"]}>
            <h2>Organizations</h2>

            <section className={[styles["container"], styles["table"]].join(" ")}>
                <Table
                    cols={organizationTableColumns}
                    rows={organizationList}
                    totalRows={totalRows}
                    page={page}
                    totalPages={totalPages}
                    pageSize={PAGE_SIZE}
                    onPageChange={onPageChange}
                    selectable
                    selectedIds={selectedIds}
                    onSelectionChange={setSelectedIds}
                    loading={loadingOrganizationList}
                    loadingFallback={<div>Loading...</div>}
                    error={errorOrganizationList}
                    errorFallback={<div>Failed to Fecth Data</div>}
                    emptyFallback={<div>Nothing Found</div>}
                />
            </section>
        </main>
    );
}
