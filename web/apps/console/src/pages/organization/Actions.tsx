// PERF: split these 3 buttons and there forms, modals to separated files.
import type {
    RequestCreateOrganization,
    RequestDeleteOrganizationBatch,
    RequestUpdateOrganization,
    RequestUpdateOrganizationBatch,
} from "@web/service/dtos/organization";
import type { Organization } from "@web/service/models/organization";

import service from "@web/service";
import Button from "@/components/button";
import Modal from "@/components/modal";
import Form from "@/components/form";
import { useState } from "react";
import { ClipboardPen, ListPlus, Trash } from "lucide-react";

import styles from "./index.module.css";

const TEXT_RULE = {
    required: true,
    min: 3,
    max: 30,
};

type Props = {
    selectedOids: Set<string>;
    onCreate: (org: Organization) => void;
    onUpdate: (orgs: Organization[]) => void;
};

export default function Actions(props: Props) {
    // Create an organization.
    const createForm = Form.useForm<RequestCreateOrganization>();
    const [isOpenCreateModal, setIsOpenCreateModal] = useState(false);
    const [loadingCreate, setLoadingCreate] = useState(false);
    const onSubmitCreate = () => {
        createForm.submit(async (fields: RequestCreateOrganization) => {
            setLoadingCreate(true);
            // PERF: catch the request errors.
            try {
                const resp = await service.post<RequestCreateOrganization, Organization>(
                    "/api/organization",
                    {
                        body: fields,
                    },
                );
                setIsOpenCreateModal(false);
                props.onCreate(resp);
                createForm.cleanup();
            } finally {
                setLoadingCreate(false);
            }
        });
    };

    // Update organiztions in batch.
    const updateForm = Form.useForm<RequestUpdateOrganization>();
    const [isOpenUpdateModal, setIsOpenUpdateModal] = useState(false);
    const [loadingUpdate, setLoadingUpdate] = useState(false);
    const onSubmitUpdate = async () => {
        updateForm.submit(async (fields: RequestUpdateOrganization) => {
            setLoadingUpdate(true);
            // PERF: catch the request errors.
            try {
                // Construct the body from ids and same field values.
                const body = {
                    items: [...props.selectedOids].map((id) => ({
                        id,
                        ...fields,
                    })),
                };
                const resp = await service.patch<RequestUpdateOrganizationBatch, Organization[]>(
                    "/api/organization/batch",
                    { body },
                );
                setIsOpenUpdateModal(false);
                props.onUpdate(resp);
                updateForm.cleanup();
            } finally {
                setLoadingUpdate(false);
            }
        });
    };

    // Delete organizations in batch.
    const [isOpenDeleteModal, setIsOpenDeleteModal] = useState(false);
    const [loadingDelete, setLoadingDelete] = useState(false);
    const onSubmitDelete = async () => {
        setLoadingDelete(true);
        // PERF: catch the request errors.
        try {
            await service.delete<RequestDeleteOrganizationBatch>("/api/organization/batch", {
                body: {
                    ids: [...props.selectedOids],
                },
            });
        } finally {
            setLoadingDelete(false);
        }
    };

    return (
        <>
            <section className={styles["batch_actions"]}>
                <h4>- Actions</h4>

                <Button onClick={() => setIsOpenCreateModal(true)}>
                    <ListPlus />
                </Button>

                <Button
                    onClick={() => setIsOpenUpdateModal(true)}
                    disabled={props.selectedOids.size === 0}>
                    <ClipboardPen />
                </Button>

                <Button
                    type="danger"
                    onClick={() => setIsOpenDeleteModal(true)}
                    disabled={props.selectedOids.size === 0}>
                    <Trash />
                </Button>
            </section>

            <Modal
                title="Create An Organization"
                isOpen={isOpenCreateModal}
                loading={loadingCreate}
                confirmable
                onConfirm={onSubmitCreate}
                onClose={() => setIsOpenCreateModal(false)}>
                <Form form={createForm}>
                    <Form.Item name="name" label="Name (min=3, max=30)" rules={TEXT_RULE} />
                    <Form.Item name="location" label="Location (min=3, max=30)" rules={TEXT_RULE} />
                </Form>
            </Modal>

            <Modal
                title={`Edit Organizations (${props.selectedOids.size})`}
                isOpen={isOpenUpdateModal}
                loading={loadingUpdate}
                confirmable
                onConfirm={onSubmitUpdate}
                onClose={() => setIsOpenUpdateModal(false)}>
                <Form form={updateForm}>
                    <Form.Item name="name" label="Name (min=3, max=30)" rules={TEXT_RULE} />
                    <Form.Item name="location" label="Location (min=3, max=30)" rules={TEXT_RULE} />
                </Form>
            </Modal>

            <Modal
                title={`Selected Organizations (${props.selectedOids.size})`}
                isOpen={isOpenDeleteModal}
                loading={loadingDelete}
                confirmable
                onConfirm={onSubmitDelete}
                onClose={() => setIsOpenDeleteModal(false)}>
                <ul className={styles["batch_delete"]}>
                    {[...props.selectedOids].map((id) => (
                        <li key={id}>{id}</li>
                    ))}
                </ul>
            </Modal>
        </>
    );
}
