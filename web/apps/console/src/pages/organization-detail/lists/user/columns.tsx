import type { User } from "@web/service/models/user";
import type { Columns } from "@/components/table/Table";

import { getDateFromStr } from "@/utils/time";
import { ClipboardPen } from "lucide-react";

export function getUserTableColumns(): Columns<User, "actions"> {
    return [
        {
            key: "id",
            width: 80,
            head: () => <span>ID</span>,
            body: (row) => <span>{row.id.slice(0, 6)}</span>,
        },
        {
            key: "organization_id",
            width: 80,
            head: () => <span>Organization ID</span>,
            body: (row) => (
                <span>{row.organization_id ? row.organization_id.slice(0, 6) : "--"}</span>
            ),
        },
        {
            key: "email",
            width: 80,
            head: () => <span>Email</span>,
            body: (row) => <span>{row.email}</span>,
        },
        {
            key: "name",
            width: 100,
            head: () => <span>Name</span>,
            body: (row) => <span>{row.name}</span>,
        },
        {
            key: "role",
            width: 50,
            head: () => <span>Role</span>,
            body: (row) => <span>{row.role}</span>,
        },
        {
            key: "created_at",
            width: 120,
            head: () => <span>Created At</span>,
            body: (row) => <span>{getDateFromStr(row.created_at, "yyyy-mm-dd")}</span>,
        },
        {
            key: "actions",
            width: 80,
            head: () => <span>Actions</span>,
            body: (row) => (
                <>
                    <span>
                        <ClipboardPen />
                    </span>
                </>
            ),
        },
    ];
}
