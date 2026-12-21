import type { Organization } from "@web/service/models/organization";

import Table from "@/components/table/Table";
import { PAGE_SIZE } from "@/constants";
import Create from "./actions/Create";
import Delete from "./actions/Delete";
import Update from "./actions/Update";
import { getOrganizationTableColumns } from "./columns";
import { useOrganizationList } from "./hooks/useOrganizationList";
import { useState } from "react";

import styles from "./index.module.css";

// PERF: race conditions and loading for changing pages.
// PERF: hover to show the whole name, location and time.
export default function OrganizationPage() {
    const {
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
    } = useOrganizationList();
    const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

    const onPageChange = (nextPage: number) => {
        setPage(nextPage);
        setSelectedIds(new Set());
    };

    // Organization item operation event handlers.
    const onEnter = (id: string) => {
        // TODO: navigate to the detail page.
        console.log(`ENTER: ${id}`);
    };

    const onCreate = async () => {
        await addOrganization();
    };

    const [deleteTargetId, setDeleteTargetId] = useState<string>("");
    const onDelete = async () => {
        await removeOrganization();
        setDeleteTargetId("");
    };
    const onCloseDelete = () => setDeleteTargetId("");

    const [updateTargetId, setUpdateTargetId] = useState<string>("");
    const updateTarget = organizations.find((org) => org.id === updateTargetId);
    const onUpdate = (org: Organization) => {
        replaceOrganization(org);
        setUpdateTargetId("");
    };
    const onCloseUpdate = () => setUpdateTargetId("");

    // Register the event hooks to table items.
    const organizationTableColumns = getOrganizationTableColumns({
        onEnter,
        onEdit: (id) => setUpdateTargetId(id),
        onDelete: (id) => setDeleteTargetId(id),
    });

    return (
        <>
            <main className={styles["container"]}>
                <h2>Organizations</h2>

                <section className={styles["batch_actions"]}>
                    <h4>- Actions</h4>

                    <Create onCreate={onCreate} />

                    {/** <BatchUpdate /> */}
                    {/** <BatchDelete /> */}
                </section>

                <Table
                    cols={organizationTableColumns}
                    rows={organizations}
                    // ...
                    page={page}
                    pageSize={PAGE_SIZE}
                    totalPages={totalPages}
                    totalRows={totalRows}
                    onPageChange={onPageChange}
                    // ...
                    loading={loading}
                    loadingFallback={<div>Loading...</div>}
                    // ...
                    error={error}
                    errorFallback={<div>Failed to Fecth Data</div>}
                    // ...
                    emptyFallback={<div>Nothing Found</div>}
                    // ...
                    selectable
                    selectedIds={selectedIds}
                    onSelectionChange={setSelectedIds}
                />
            </main>

            <Delete oid={deleteTargetId} onDelete={onDelete} onClose={onCloseDelete} />
            <Update org={updateTarget} onUpdate={onUpdate} onClose={onCloseUpdate} />
        </>
    );
}
