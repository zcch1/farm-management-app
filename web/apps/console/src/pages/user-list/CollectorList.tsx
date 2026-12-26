import Table from "@/components/table/Table";
import { PAGE_SIZE } from "@/constants";
import { getUserTableColumns } from "./columns";
import { useUserList } from "./hooks/useUserList";
import Create from "./actions/Create";
import Update from "./actions/Update";
import Delete from "./actions/Delete";
import { useState } from "react";
import { useParams } from "react-router";

import styles from "./index.module.css";

export default function CollectorList() {
    const { oid } = useParams();

    const {
        page,
        totalPages,
        totalRows,

        users,
        loading,
        error,

        setPage,
        addUser,
        removeUser,
        replaceUser,
    } = useUserList(oid, "COLLECTOR");

    // User item operation event handlers.
    const onCreate = async () => {
        await addUser();
    };

    const [updateTargetId, setUpdateTargetId] = useState<string>("");
    const updateTarget = users.find((user) => user.id === updateTargetId);
    const onUpdate = () => {
        replaceUser();
        setUpdateTargetId("");
    };
    const onCloseUpdate = () => setUpdateTargetId("");

    const [deleteTargetId, setDeleteTargetId] = useState<string>("");
    const onDelete = async () => {
        await removeUser();
        setDeleteTargetId("");
    };
    const onCloseDelete = () => setDeleteTargetId("");

    const userTableColumns = getUserTableColumns({
        onUpdate: (id) => setUpdateTargetId(id),
        onDelete: (id) => setDeleteTargetId(id),
    });

    return (
        <>
            <main className={styles["container"]}>
                <section className={styles["batch_actions"]}>
                    <h4>- Actions</h4>
                    <Create oid={oid} role="COLLECTOR" onCreate={onCreate} />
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

            <Update user={updateTarget} onUpdate={onUpdate} onClose={onCloseUpdate} />
            <Delete uid={deleteTargetId} onDelete={onDelete} onClose={onCloseDelete} />
        </>
    );
}
