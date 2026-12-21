import type { ResponsePage } from "@web/service/dtos/page";
import type { Organization } from "@web/service/models/organization";
import type { ResponseOrganization } from "@web/service/dtos/organization";
import type { RequestUpdateOrganization } from "@web/service/dtos/organization";

import service from "@web/service";
import { useEffect, useState } from "react";
import Table from "@/components/table/Table";
import Modal from "@/components/modal";
import Form from "@/components/form";
import Actions from "./Actions";
import { getOrganizationTableColumns } from "./columns";

import styles from "./index.module.css";

const PAGE_SIZE = 20;

// PERF: race conditions and loading for changing pages.
export default function OrganizationPage() {
    // Pagination.
    const [page, setPage] = useState(0);
    const [totalPages, setTotalPages] = useState(0);
    const [totalRows, setTotalRows] = useState(0);

    const onPageChange = (nextPage: number) => {
        setPage(nextPage);
        setSelectedIds(new Set());
    };

    // TODO: hover to show the whole name, location and time.
    // Organization list state and table status states.
    const [organizationList, setOrganizationList] = useState<Organization[]>([]);
    const [loadingOrganizationList, setLoadingOrganizationList] = useState(true);
    const [errorOrganizationList, setErrorOrganizationList] = useState(false);

    useEffect(() => {
        const fetchList = async (page: number, size: number) => {
            try {
                const resp = await service.get<ResponsePage<Organization>>(
                    `/api/organization/list?page=${page}&size=${size}`,
                );

                setTotalPages(resp.total_pages);
                setTotalRows(resp.total_rows);
                setOrganizationList(resp.rows);
            } catch {
                setErrorOrganizationList(true);
            } finally {
                setLoadingOrganizationList(false);
            }
        };
        fetchList(page, PAGE_SIZE);
    }, [page]);

    // Select the list items.
    const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

    // Organization item detail operation event hooks,
    // and related modal states.
    const onEnter = (id: string) => {
        // TODO: navigate to the detail page.
        console.log(`ENTER: ${id}`);
    };

    // Use 1 when create a new organization,
    // and -1 when delete one.
    const updateTotals = (val: 1 | -1) => {
        const nextTotalRows = totalRows + val;
        setTotalRows(nextTotalRows);

        const mod = nextTotalRows % PAGE_SIZE;
        const div = Math.floor(nextTotalRows / PAGE_SIZE);
        setTotalPages(mod === 0 ? div : div + 1);
    };

    // Delete an organization item.
    const [isOpenDeleteModal, setIsOpenDeleteModal] = useState(false);
    const [deleteTargetId, setDeleteTargetId] = useState<string>("");
    const [loadingDelete, setLoadingDelete] = useState(false);
    const onDelete = (id: string) => {
        setIsOpenDeleteModal(true);
        setDeleteTargetId(id);
    };
    const onConfirmDelete = async () => {
        try {
            setLoadingDelete(true);
            await service.delete(`/api/organization/${deleteTargetId}`);
            setIsOpenDeleteModal(false);

            // Delete the target ID from the
            // original organization list state.
            setOrganizationList((prev) => {
                const next: Organization[] = [];
                for (let i = 0; i < prev.length; i++) {
                    if (prev[i].id === deleteTargetId) continue;
                    next.push(prev[i]);
                }
                return next;
            });
            // Also need to change the total rows and total pages.
            updateTotals(-1);
        } finally {
            setLoadingDelete(false);
        }
    };

    // Edit or update an organization item.
    const form = Form.useForm<RequestUpdateOrganization>();
    const [isOpenEditModal, setIsOpenEditModal] = useState(false);
    const [loadingEdit, setLoadingEdit] = useState(false);
    const [editTargetId, setEditTargetId] = useState<string>("");
    const editTarget = organizationList.find((o) => o.id === editTargetId);
    const onEdit = (id: string) => {
        setIsOpenEditModal(true);
        setEditTargetId(id);
    };
    // Function to send the update request,
    // and to handle the validation errors.
    const onConfirmEdit = () => {
        form.submit(async (fields: RequestUpdateOrganization) => {
            try {
                setLoadingEdit(true);
                const resp = await service.patch<RequestUpdateOrganization, ResponseOrganization>(
                    `/api/organization/${editTargetId}`,
                    {
                        body: fields,
                    },
                );

                // Update the organization state.
                setOrganizationList((prev) => {
                    const next = [...prev];
                    for (let i = 0; i < next.length; i++) {
                        if (next[i].id === editTarget?.id) {
                            next[i] = resp;
                        }
                    }
                    return next;
                });

                setIsOpenEditModal(false);
            } finally {
                setLoadingEdit(false);
            }
        });
    };

    // Register the event hooks to table items.
    const organizationTableColumns = getOrganizationTableColumns({
        onEnter,
        onEdit,
        onDelete,
    });

    return (
        <>
            <main className={styles["container"]}>
                <h2>Organizations</h2>

                <Actions
                    selectedOids={selectedIds}
                    onCreate={(org) => {
                        setOrganizationList((prev) => {
                            const next = [...prev];
                            // FIX: 1. when the total row number is smaller than 20,
                            // we don't pop the last value.
                            // 2. when the current page is not the first page,
                            // we need to go back to first page then update the list.
                            next.pop();
                            next.unshift(org);
                            return next;
                        });
                        updateTotals(1);
                    }}
                    onUpdate={(orgs) => {
                        const map = new Map(orgs.map((org) => [org.id, org]));
                        setOrganizationList((prev) => prev.map((org) => map.get(org.id) ?? org));
                    }}
                />

                <Table
                    cols={organizationTableColumns}
                    rows={organizationList}
                    totalRows={totalRows}
                    page={page}
                    totalPages={totalPages}
                    pageSize={PAGE_SIZE}
                    onPageChange={onPageChange}
                    selectable
                    selectedIds={selectedIds}
                    onSelectionChange={setSelectedIds}
                    loading={loadingOrganizationList}
                    loadingFallback={<div>Loading...</div>}
                    error={errorOrganizationList}
                    errorFallback={<div>Failed to Fecth Data</div>}
                    emptyFallback={<div>Nothing Found</div>}
                />
            </main>

            <Modal
                title="Confirm to Delete?"
                isOpen={isOpenDeleteModal}
                loading={loadingDelete}
                confirmable
                onConfirm={onConfirmDelete}
                onClose={() => setIsOpenDeleteModal(false)}
            />
            <Modal
                title="Edit the Organization"
                isOpen={isOpenEditModal}
                loading={loadingEdit}
                confirmable
                onConfirm={onConfirmEdit}
                onClose={() => setIsOpenEditModal(false)}
            >
                {editTarget && (
                    <div key={editTarget.id}>
                        <Form<RequestUpdateOrganization> form={form}>
                            <Form.Item
                                name="name"
                                label="Name (min=3, max=30)"
                                initialValue={editTarget.name}
                                rules={{
                                    required: true,
                                    min: 3,
                                    max: 30,
                                }}
                            />
                            <Form.Item
                                name="location"
                                label="Location (min=3, max=30)"
                                initialValue={editTarget.location}
                                rules={{
                                    required: true,
                                    min: 3,
                                    max: 30,
                                }}
                            />
                        </Form>
                    </div>
                )}
            </Modal>
        </>
    );
}
