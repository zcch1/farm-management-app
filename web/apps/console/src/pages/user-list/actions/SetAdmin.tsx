import type { RequestUpdateUser } from "@web/service/dtos/user";
import type { User } from "@web/service/models/user";

import Modal from "@/components/modal";
import service from "@web/service";
import { useState } from "react";

type Props = {
    user?: User;
    onSetAdmin: () => void;
    onClose: () => void;
};

export default function SetAdmin(props: Props) {
    const [loadingAdmin, setLoadingAdmin] = useState(false);

    const onConfirmAdmin = async () => {
        if (!props.user) return;
        try {
            setLoadingAdmin(true);
            await service.patch<RequestUpdateUser>(`/api/user/${props.user.id}`, {
                body: { role: "ADMIN" },
                kind: "empty",
            });
            props.onSetAdmin();
        } finally {
            setLoadingAdmin(false);
        }
    };

    return (
        <Modal
            title="Set User as Admin?"
            isOpen={!!props.user}
            loading={loadingAdmin}
            confirmable
            onConfirm={onConfirmAdmin}
            onClose={props.onClose}
        />
    );
}
