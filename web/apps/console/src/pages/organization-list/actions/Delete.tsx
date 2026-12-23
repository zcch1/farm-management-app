import Modal from "@/components/modal";
import service from "@web/service";
import { useState } from "react";

type Props = {
    oid: string;
    onDelete: (oid: string) => void;
    onClose: () => void;
};

export default function Delete(props: Props) {
    const [loadingDelete, setLoadingDelete] = useState(false);

    const onConfirmDelete = async () => {
        try {
            setLoadingDelete(true);
            await service.delete(`/api/organization/${props.oid}`);
            props.onDelete(props.oid);
        } finally {
            setLoadingDelete(false);
        }
    };

    return (
        <Modal
            title="Confirm to Delete?"
            isOpen={!!props.oid}
            loading={loadingDelete}
            confirmable
            onConfirm={onConfirmDelete}
            onClose={props.onClose}
        />
    );
}
