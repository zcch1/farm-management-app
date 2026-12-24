import type { RequestCreateUser } from "@web/service/dtos/user";
import type { UserRole } from "@web/service/models/user";

import Button from "@/components/button";
import Modal from "@/components/modal";
import Form from "@/components/form";
import service from "@web/service";
import { FORM_TEXT_RULE } from "@/constants";
import { UNDEFINED_OID } from "@/constants/errors";
import { useState } from "react";
import { ListPlus } from "lucide-react";

const EMAIL_RULE = { required: true, min: 3, max: 50 };

type Props = {
    oid?: string;
    role?: UserRole;
    onCreate: () => Promise<void>;
};

export default function Create(props: Props) {
    const isCollector = props.role === "COLLECTOR";

    const createForm = Form.useForm<RequestCreateUser>();
    const [isOpenCreateModal, setIsOpenCreateModal] = useState(false);
    const [loadingCreate, setLoadingCreate] = useState(false);

    const onSubmitCreate = () => {
        createForm.submit(async (fields: RequestCreateUser) => {
            setLoadingCreate(true);

            // PERF: catch the request errors.
            try {
                if (!isCollector && !props.oid) throw new Error(UNDEFINED_OID);

                const body: RequestCreateUser = {
                    organization_id: isCollector ? "" : props.oid,
                    role: isCollector ? "COLLECTOR" : "USER",
                    ...fields,
                };

                // TODO: the collector organization id could be null.
                await service.post<RequestCreateUser>("/api/user", {
                    body,
                    kind: "empty",
                });
                setIsOpenCreateModal(false);
                await props.onCreate();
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
                title={`Create A ${isCollector ? "Collector" : "User"}`}
                isOpen={isOpenCreateModal}
                loading={loadingCreate}
                confirmable
                onConfirm={onSubmitCreate}
                onClose={() => setIsOpenCreateModal(false)}>
                <Form form={createForm}>
                    <Form.Item
                        name="email"
                        label="Email"
                        type="email"
                        rules={EMAIL_RULE}
                    />
                    <Form.Item
                        name="password"
                        label="Password (min=3, max=30)"
                        type="password"
                        rules={FORM_TEXT_RULE}
                    />
                    <Form.Item
                        name="name"
                        label="Name (min=3, max=30)"
                        rules={FORM_TEXT_RULE}
                    />
                </Form>
            </Modal>
        </>
    );
}
