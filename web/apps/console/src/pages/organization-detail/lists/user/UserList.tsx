import Table from "@/components/table/Table";
import { PAGE_SIZE } from "@/constants";
import { getUserTableColumns } from "./columns";
import { useUserList } from "./useUserList";

// import Create from "./Create";

export default function UserList() {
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
        <>
            {/* <section className={styles["batch_actions"]}>
                <Create onCreate={onCreate} />
            </section> */}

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
        </>
    );
}
