import type { Organization } from "@web/service/models/organization";
import type { TabItem } from "@/components/tabs";

import service from "@web/service";
import Button from "@/components/button";
import Tabs from "@/components/tabs";
import UserList from "@/pages/user-list/UserList";
import { useEffect, useState } from "react";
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

    const [loading, setLoading] = useState(false);
    const [organization, setOrganization] = useState<Organization>();
    useEffect(() => {
        const load = async () => {
            setLoading(true);
            try {
                const resp = await service.get<Organization>(`/api/organization/${oid}`);
                setOrganization(resp);
            } catch {
            } finally {
                setLoading(false);
            }
        };
        load();
    }, [oid]);

    return (
        <>
            <main className={styles["container"]}>
                <section className={styles["title"]}>
                    <div>
                        <Button onClick={() => navigate("/")}>
                            <ArrowLeft />
                        </Button>
                        <h2>{oid?.toUpperCase()}</h2>
                    </div>

                    {loading ? (
                        <span>Loading...</span>
                    ) : organization ? (
                        <span>
                            {organization?.name} | {organization?.location}
                        </span>
                    ) : (
                        <span>
                            <span>Failed to Load</span>
                        </span>
                    )}
                </section>

                <section className={styles["content"]}>
                    <Tabs<TabItems> initialKey="user" tabs={tabs} />
                </section>
            </main>
        </>
    );
}
