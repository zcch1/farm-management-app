import type { Organization } from "@web/service/models/organization";
import type { Columns } from "@/components/table/Table";

import { getDateFromStr } from "@/utils/time";

export const organizationTableColumns: Columns<Organization, "action"> = [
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
                <span>hihihihihi</span>
                <div>hi</div>
                <span>asdfasdf</span>
            </>
        ),
    },
];
