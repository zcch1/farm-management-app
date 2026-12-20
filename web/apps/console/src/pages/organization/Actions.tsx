import type { RequestCreateOrganization } from "@web/service/dtos/organization";
import type { Organization } from "@web/service/models/organization";

import Button from "@/components/button";
import Modal from "@/components/modal";
import Form from "@/components/form";
import { useState } from "react";
import { ClipboardPen, ListPlus, Trash } from "lucide-react";

import styles from "./index.module.css";
import service from "@web/service";

const TEXT_RULE = {
    required: true,
    min: 3,
    max: 30,
};

type Props = {
    onCreate: (org: Organization) => void;
};

export default function Actions(props: Props) {
    // Create an organization.
    const createForm = Form.useForm<RequestCreateOrganization>();
    const [isOpenCreateModal, setIsOpenCreateModal] = useState(false);
    const [loadingCreate, setLoadingCreate] = useState(false);
    const onSubmitCreate = () => {
        createForm.submit(async (fields: RequestCreateOrganization) => {
            setLoadingCreate(true);
            // TODO: catch the request errors.
            try {
                const resp = await service.post<RequestCreateOrganization, Organization>(
                    "/api/organization",
                    {
                        body: fields,
                    },
                );
                setIsOpenCreateModal(false);
                props.onCreate(resp);
                // TODO: clear the form contents after create successfully.
            } finally {
                setLoadingCreate(false);
            }
        });
    };

    const onBatchUpdate = () => {};
    const onBatchDelete = () => {};

    return (
        <>
            <section className={styles["batch_actions"]}>
                <h4>- Actions</h4>

                <Button onClick={() => setIsOpenCreateModal(true)}>
                    <ListPlus />
                </Button>

                <Button disabled>
                    <ClipboardPen />
                </Button>

                <Button type="danger" disabled>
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
        </>
    );
}
