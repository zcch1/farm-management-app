import type { UserRole } from "@web/service/models/user";

import Table from "@/components/table/Table";
import { PAGE_SIZE } from "@/constants";
import { getUserTableColumns } from "./columns";
import { useUserList } from "./hooks/useUserList";
import Create from "./actions/Create";
import SetAdmin from "./actions/SetAdmin";
import Update from "./actions/Update";
import Delete from "./actions/Delete";
import { useOrganizationAdmin } from "./hooks/useOrganizationAdmin";
import { useState } from "react";
import { useParams } from "react-router";

import styles from "./index.module.css";

type Props = {
    // The role of the listed users.
    // Omit it to list all non-admin users of the organization.
    role?: UserRole;
};

export default function UserList(props: Props) {
    const { oid } = useParams();
    const isCollectorList = props.role === "COLLECTOR";

    const { admin, loading: loadingAdmin, fetchAdmin } = useOrganizationAdmin(oid);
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
    } = useUserList(oid, props.role);

    // User item operation event handlers.
    const onCreate = async () => {
        await addUser();
    };

    const [setAdminTargetId, setSetAdminTargetId] = useState<string>("");
    const setAdminTarget = users.find((user) => user.id === setAdminTargetId);
    const onSetAdmin = async () => {
        // Update the user list then update the admin profile together.
        await Promise.all([replaceUser(), fetchAdmin()]);
        setSetAdminTargetId("");
    };
    const onCloseSetAdmin = () => setSetAdminTargetId("");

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
        onSetAdmin: isCollectorList ? undefined : (id) => setSetAdminTargetId(id),
        onDelete: (id) => setDeleteTargetId(id),
    });

    return (
        <>
            <main className={styles["container"]}>
                <section className={styles["batch_actions"]}>
                    <h4>- Actions</h4>
                    <Create
                        oid={oid}
                        role={props.role}
                        onCreate={onCreate}
                    />
                </section>

                {!isCollectorList && (
                    <section>
                        {loadingAdmin ? (
                            <span>Loading...</span>
                        ) : admin ? (
                            <div>
                                <span>
                                    Admin: {admin.name} | [{admin.email}]
                                </span>
                            </div>
                        ) : (
                            <span>Admin Not Set</span>
                        )}
                    </section>
                )}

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

            {!isCollectorList && (
                <SetAdmin
                    user={setAdminTarget}
                    onSetAdmin={onSetAdmin}
                    onClose={onCloseSetAdmin}
                />
            )}
            <Update
                user={updateTarget}
                onUpdate={onUpdate}
                onClose={onCloseUpdate}
            />
            <Delete
                uid={deleteTargetId}
                onDelete={onDelete}
                onClose={onCloseDelete}
            />
        </>
    );
}
