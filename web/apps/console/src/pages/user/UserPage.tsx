import Table from "@/components/table/Table";
import { PAGE_SIZE } from "@/constants";
import Create from "./actions/Create";
import { getUserTableColumns } from "./columns";
import { useUserList } from "./hooks/useUserList";

import styles from "./index.module.css";

export default function UserPage() {
    const {
        page,
        totalPages,
        totalRows,

        users,
        loading,
        error,

        setPage,
        addUser,
    } = useUserList();

    // User item operation event handlers.
    const onCreate = async () => {
        await addUser();
    };

    const userTableColumns = getUserTableColumns();

    return (
        <main className={styles["container"]}>
            <h2>Users</h2>

            <section className={styles["batch_actions"]}>
                <h4>- Actions</h4>

                <Create onCreate={onCreate} />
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
