import Table from "@/components/table/Table";
import { PAGE_SIZE } from "@/constants";
import { getUserTableColumns } from "./columns";
import { useUserList } from "./hooks/useUserList";
import Create from "./Create";

import styles from "./index.module.css";
import { useParams } from "react-router";
import { useOrganizationAdmin } from "./hooks/useOrganizationAdmin";

export default function UserList() {
    const { oid } = useParams();

    const { admin, loading: loadingAdmin, changeAdmin } = useOrganizationAdmin(oid);
    const {
        page,
        totalPages,
        totalRows,

        users,
        loading,
        error,

        setPage,
        addUser,
    } = useUserList(oid);

    // User item operation event handlers.
    const onCreate = async () => {
        await addUser();
    };

    const userTableColumns = getUserTableColumns({
        onUpdate: (id) => {},
        onSetAdmin: (id) => {},
        onDelete: (id) => {},
    });

    return (
        <main className={styles["container"]}>
            <section className={styles["batch_actions"]}>
                <h4>- Actions</h4>
                <Create oid={oid} onCreate={onCreate} />
            </section>

            <section>
                {loadingAdmin ? (
                    <span>Loading...</span>
                ) : admin ? (
                    <div>
                        <span>
                            Admin: {admin.name} | {admin.email}
                        </span>
                    </div>
                ) : (
                    <span>Admin Not Set</span>
                )}
            </section>

            <Table
                cols={userTableColumns}
                rows={users}
                // ...
                page={page}
                pageSize={PAGE_SIZE}
                totalPages={totalPages}
                totalRows={totalRows}
                onPageChange={setPage}
                // ...
                loading={loading}
                loadingFallback={<div>Loading...</div>}
                // ...
                error={error}
                errorFallback={<div>Failed to Fecth Data</div>}
                // ...
                emptyFallback={<div>Nothing Found</div>}
            />
        </main>
    );
}
