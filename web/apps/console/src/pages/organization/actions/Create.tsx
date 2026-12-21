import type { RequestCreateOrganization } from "@web/service/dtos/organization";
import type { Organization } from "@web/service/models/organization";

import Button from "@/components/button";
import Modal from "@/components/modal";
import Form from "@/components/form";
import service from "@web/service";
import { FORM_TEXT_RULE } from "@/constants";
import { useState } from "react";
import { ListPlus } from "lucide-react";

type Props = {
    onCreate: (org: Organization) => void;
};

export default function Create(props: Props) {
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

    return (
        <>
            <Button onClick={() => setIsOpenCreateModal(true)}>
                <ListPlus />
            </Button>

            <Modal
                title="Create An Organization"
                isOpen={isOpenCreateModal}
                loading={loadingCreate}
                confirmable
                onConfirm={onSubmitCreate}
                onClose={() => setIsOpenCreateModal(false)}
            >
                <Form form={createForm}>
                    <Form.Item name="name" label="Name (min=3, max=30)" rules={FORM_TEXT_RULE} />
                    <Form.Item
                        name="location"
                        label="Location (min=3, max=30)"
                        rules={FORM_TEXT_RULE}
                    />
                </Form>
            </Modal>
        </>
    );
}
