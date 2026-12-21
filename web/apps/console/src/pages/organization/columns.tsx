import type { Organization } from "@web/service/models/organization";
import type { Columns } from "@/components/table/Table";

import { getDateFromStr } from "@/utils/time";
import { ClipboardPen, LogIn, Trash } from "lucide-react";

import styles from "./index.module.css";

type Events = {
    onEnter: (id: string) => void;
    onEdit: (id: string) => void;
    onDelete: (id: string) => void;
};

// TODO: the ADMIN user of the organization.
// There is only one ADMIN for one organization.
export function getOrganizationTableColumns(e: Events): Columns<Organization, "number" | "action"> {
    return [
        {
            key: "number",
            width: 45,
            head: () => <span>No.</span>,
            body: (_, idx) => <span>{(idx + 1).toString().padStart(2, "0")}</span>,
        },
        {
            key: "id",
            width: 80,
            head: () => <span>ID</span>,
            body: (row) => <span>{row.id.slice(0, 6)}</span>,
        },
        {
            key: "name",
            width: 100,
            head: () => <span>Name</span>,
            body: (row) => <span>{row.name}</span>,
        },
        {
            key: "location",
            width: 160,
            head: () => <span>Location</span>,
            body: (row) => <span>{row.location}</span>,
        },
        {
            key: "created_at",
            width: 120,
            head: () => <span>Creation</span>,
            body: (row) => <span>{getDateFromStr(row.created_at, "yyyy-mm-dd")}</span>,
        },
        {
            key: "action",
            width: 100,
            head: () => <span>Action</span>,
            body: (row) => (
                <>
                    <span className={styles["action"]} onClick={() => e.onEnter(row.id)}>
                        <LogIn />
                    </span>

                    <span className={styles["action"]} onClick={() => e.onEdit(row.id)}>
                        <ClipboardPen />
                    </span>

                    <span
                        className={[styles["action"], styles["delete"]].join(" ")}
                        onClick={() => e.onDelete(row.id)}>
                        <Trash />
                    </span>
                </>
            ),
        },
    ];
}
