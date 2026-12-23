import type {
    RequestUpdateOrganization,
    RequestUpdateOrganizationBatch,
} from "@web/service/dtos/organization";
import type { Organization } from "@web/service/models/organization";

import Button from "@/components/button";
import Modal from "@/components/modal";
import Form from "@/components/form";
import service from "@web/service";
import { useState } from "react";
import { ClipboardPen } from "lucide-react";
import { FORM_TEXT_RULE } from "@/constants";

type Props = {
    selectedOids: Set<string>;
    onUpdate: (orgs: Organization[]) => void;
};

export default function BatchUpdate(props: Props) {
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

    return (
        <>
            <Button
                onClick={() => setIsOpenUpdateModal(true)}
                disabled={props.selectedOids.size === 0}
            >
                <ClipboardPen />
            </Button>

            <Modal
                title={`Edit Organizations (${props.selectedOids.size})`}
                isOpen={isOpenUpdateModal}
                loading={loadingUpdate}
                confirmable
                onConfirm={onSubmitUpdate}
                onClose={() => setIsOpenUpdateModal(false)}
            >
                <Form form={updateForm}>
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
