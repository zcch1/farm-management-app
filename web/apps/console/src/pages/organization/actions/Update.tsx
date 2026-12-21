import type {
    RequestUpdateOrganization,
    ResponseOrganization,
} from "@web/service/dtos/organization";
import type { Organization } from "@web/service/models/organization";

import Modal from "@/components/modal";
import Form from "@/components/form";
import service from "@web/service";
import { useState } from "react";
import { FORM_TEXT_RULE } from "@/constants";

type Props = {
    org?: Organization;
    onUpdate: (org: Organization) => void;
    onClose: () => void;
};

export default function Update(props: Props) {
    const form = Form.useForm<RequestUpdateOrganization>();
    const [loadingEdit, setLoadingEdit] = useState(false);

    // Function to send the update request.
    const onConfirmEdit = () => {
        form.submit(async (fields: RequestUpdateOrganization) => {
            if (!props.org) return;
            try {
                setLoadingEdit(true);
                const resp = await service.patch<RequestUpdateOrganization, ResponseOrganization>(
                    `/api/organization/${props.org.id}`,
                    {
                        body: fields,
                    },
                );
                props.onUpdate(resp);
            } finally {
                setLoadingEdit(false);
            }
        });
    };

    return (
        <Modal
            title="Edit the Organization"
            isOpen={!!props.org}
            loading={loadingEdit}
            confirmable
            onConfirm={onConfirmEdit}
            onClose={props.onClose}
        >
            {props.org && (
                <Form<RequestUpdateOrganization> form={form}>
                    <Form.Item
                        name="name"
                        label="Name (min=3, max=30)"
                        initialValue={props.org.name}
                        rules={FORM_TEXT_RULE}
                    />
                    <Form.Item
                        name="location"
                        label="Location (min=3, max=30)"
                        initialValue={props.org.location}
                        rules={FORM_TEXT_RULE}
                    />
                </Form>
            )}
        </Modal>
    );
}
