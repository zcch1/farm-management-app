import type { Organization } from "@web/service/models/organization";

import { useEffect, useState } from "react";

import service from "@web/service";
import Table from "@/components/table/Table";

import { organizationTableColumns } from "./columns";

import styles from "./index.module.css";

export default function OrganizationPage() {
    // TODO: hover to show the whole name, location and time.
    // TODO: backend pagination.
    const [organizationList, setOrganizationList] = useState<Organization[]>([]);
    const [loadingOrganizationList, setLoadingOrganizationList] = useState(true);

    // Select the list items.
    const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

    useEffect(() => {
        service
            .get<Organization[]>("/api/organization/list")
            .then((resp) => {
                setOrganizationList(resp);
            })
            .finally(() => {
                setLoadingOrganizationList(false);
            });
    }, []);

    return (
        <main className={styles["organization"]}>
            <h2>Organizations</h2>

            <div className={styles["table"]}>
                <Table
                    cols={organizationTableColumns}
                    rows={organizationList}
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
