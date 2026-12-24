import type { RequestUpdateUser } from "@web/service/dtos/user";
import type { User } from "@web/service/models/user";

import Modal from "@/components/modal";
import Form from "@/components/form";
import service from "@web/service";
import { useState } from "react";
import { FORM_TEXT_RULE } from "@/constants";

type Props = {
    user?: User;
    onUpdate: () => void;
    onClose: () => void;
};

export default function Update(props: Props) {
    const form = Form.useForm<RequestUpdateUser>();
    const [loadingEdit, setLoadingEdit] = useState(false);

    const onConfirmEdit = () => {
        form.submit(async (fields: RequestUpdateUser) => {
            if (!props.user) return;
            try {
                setLoadingEdit(true);
                await service.patch<RequestUpdateUser>(`/api/user/${props.user.id}`, {
                    body: {
                        email: fields.email,
                        name: fields.name,
                    },
                    kind: "empty",
                });
                props.onUpdate();
            } finally {
                setLoadingEdit(false);
            }
        });
    };

    return (
        <Modal
            title="Edit the User"
            isOpen={!!props.user}
            loading={loadingEdit}
            confirmable
            onConfirm={onConfirmEdit}
            onClose={props.onClose}>
            {props.user && (
                <Form<RequestUpdateUser> form={form}>
                    <Form.Item
                        name="email"
                        label="Email"
                        type="email"
                        initialValue={props.user.email}
                        rules={FORM_TEXT_RULE}
                    />
                    <Form.Item
                        name="name"
                        label="Name (min=3, max=30)"
                        initialValue={props.user.name}
                        rules={FORM_TEXT_RULE}
                    />
                </Form>
            )}
        </Modal>
    );
}
