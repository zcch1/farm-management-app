import type { Organization } from "@web/service/models/organization";
import type { TabItem } from "@/components/tabs";

import Table from "@/components/table/Table";
import { PAGE_SIZE } from "@/constants";
import Create from "./actions/Create";
import Delete from "./actions/Delete";
import Update from "./actions/Update";
import { getOrganizationTableColumns } from "./columns";
import { useOrganizationList } from "./hooks/useOrganizationList";
import { useState } from "react";
import { useNavigate } from "react-router";

import styles from "./index.module.css";
import UserList from "../user-list/UserList";
import Tabs from "@/components/tabs";

type TabItems = "organization" | "collector";
const tabs: TabItem<TabItems>[] = [
    {
        key: "organization",
        label: "Organizations",
        children: <div>org</div>,
    },
    {
        key: "collector",
        label: "Collectors",
        children: <UserList role="COLLECTOR" />,
    },
];

// PERF: race conditions and loading for changing pages.
// PERF: hover to show the whole name, location and time.
export default function OrganizationPage() {
    const navigate = useNavigate();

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
    const onPageChange = (nextPage: number) => {
        setPage(nextPage);
    };

    // CUD event hadlers.
    const onCreate = async () => {
        await addOrganization();
    };

    const [updateTargetId, setUpdateTargetId] = useState<string>("");
    const updateTarget = organizations.find((org) => org.id === updateTargetId);
    const onUpdate = (org: Organization) => {
        replaceOrganization(org);
        setUpdateTargetId("");
    };
    const onCloseUpdate = () => setUpdateTargetId("");

    const [deleteTargetId, setDeleteTargetId] = useState<string>("");
    const onDelete = async () => {
        await removeOrganization();
        setDeleteTargetId("");
    };
    const onCloseDelete = () => setDeleteTargetId("");

    // Register the event hooks to table items,
    // and create the table columns.
    const organizationTableColumns = getOrganizationTableColumns({
        onEnter: (id: string) => navigate(`${id}`),
        onUpdate: (id) => setUpdateTargetId(id),
        onDelete: (id) => setDeleteTargetId(id),
    });

    return (
        <main className={styles["container"]}>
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
            />

            <Update
                org={updateTarget}
                onUpdate={onUpdate}
                onClose={onCloseUpdate}
            />
            <Delete
                oid={deleteTargetId}
                onDelete={onDelete}
                onClose={onCloseDelete}
            />
        </main>
    );
}
