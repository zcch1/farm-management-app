import type { TabItem } from "@/components/tabs";

import Button from "@/components/button";
import Tabs from "@/components/tabs";
import UserList from "@/pages/user-list/UserList";
import { useNavigate, useParams } from "react-router";
import { ArrowLeft } from "lucide-react";

import styles from "./index.module.css";

type TabItems = "user" | "farm";
const tabs: TabItem<TabItems>[] = [
    {
        key: "user",
        label: "Users",
        children: <UserList />,
    },
    {
        key: "farm",
        label: "Farms",
        children: <div>farm</div>,
    },
];

export default function OrganizationDetailPage() {
    const { oid } = useParams();
    const navigate = useNavigate();

    return (
        <>
            <main className={styles["container"]}>
                <section className={styles["title"]}>
                    <div>
                        <Button onClick={() => navigate("/")}>
                            <ArrowLeft />
                        </Button>
                        <span>{oid?.toUpperCase()}</span>
                    </div>

                    <span>Name | Location</span>
                </section>

                <section className={styles["content"]}>
                    <Tabs<TabItems>
                        initialKey="user"
                        tabs={tabs}
                    />
                </section>
            </main>
        </>
    );
}
