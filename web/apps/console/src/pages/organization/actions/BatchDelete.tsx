import type { RequestDeleteOrganizationBatch } from "@web/service/dtos/organization";

import service from "@web/service";
import Button from "@/components/button";
import Modal from "@/components/modal";
import { useState } from "react";
import { Trash } from "lucide-react";

import styles from "../index.module.css";

type Props = {
    selectedOids: Set<string>;
};

export default function BatchDelete(props: Props) {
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
            <Button
                type="danger"
                onClick={() => setIsOpenDeleteModal(true)}
                disabled={props.selectedOids.size === 0}
            >
                <Trash />
            </Button>

            <Modal
                title={`Selected Organizations (${props.selectedOids.size})`}
                isOpen={isOpenDeleteModal}
                loading={loadingDelete}
                confirmable
                onConfirm={onSubmitDelete}
                onClose={() => setIsOpenDeleteModal(false)}
            >
                <ul className={styles["batch_delete"]}>
                    {[...props.selectedOids].map((id) => (
                        <li key={id}>{id}</li>
                    ))}
                </ul>
            </Modal>
        </>
    );
}
