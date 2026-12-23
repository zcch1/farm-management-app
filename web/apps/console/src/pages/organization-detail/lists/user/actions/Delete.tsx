import Modal from "@/components/modal";
import service from "@web/service";
import { useState } from "react";

type Props = {
    uid: string;
    onDelete: () => void;
    onClose: () => void;
};

export default function Delete(props: Props) {
    const [loadingDelete, setLoadingDelete] = useState(false);

    const onConfirmDelete = async () => {
        try {
            setLoadingDelete(true);
            await service.delete(`/api/user/${props.uid}`);
            props.onDelete();
        } finally {
            setLoadingDelete(false);
        }
    };

    return (
        <Modal
            title="Confirm to Delete?"
            isOpen={!!props.uid}
            loading={loadingDelete}
            confirmable
            onConfirm={onConfirmDelete}
            onClose={props.onClose}
        />
    );
}
