import type { User } from "@web/service/models/user";
import type { Columns } from "@/components/table/Table";

import { getDateFromStr } from "@/utils/time";
import { ClipboardPen, Trash, UserRoundShield } from "lucide-react";

import styles from "./index.module.css";

type Events = {
    onUpdate: (id: string) => void;
    onSetAdmin?: (id: string) => void;
    onDelete: (id: string) => void;
};

export function getUserTableColumns(e: Events): Columns<User, "actions"> {
    return [
        {
            key: "id",
            width: 80,
            head: () => <span>ID</span>,
            body: (row) => <span>{row.id.slice(0, 6)}</span>,
        },
        {
            key: "email",
            width: 120,
            head: () => <span>Email</span>,
            body: (row) => <span>{row.email}</span>,
        },
        {
            key: "name",
            width: 80,
            head: () => <span>Name</span>,
            body: (row) => <span>{row.name}</span>,
        },
        {
            key: "role",
            width: 60,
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
            width: 100,
            head: () => <span>Actions</span>,
            body: (row) => (
                <>
                    {e.onSetAdmin && (
                        <span
                            className={styles["action"]}
                            onClick={() => e.onSetAdmin?.(row.id)}>
                            <UserRoundShield />
                        </span>
                    )}

                    <span
                        className={styles["action"]}
                        onClick={() => e.onUpdate(row.id)}>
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
