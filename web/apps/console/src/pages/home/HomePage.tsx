import type { TabItem } from "@/components/tabs";

import Tabs from "@/components/tabs";
import OrganizationList from "@/pages/organization-list/OrganizationList";
import CollectorList from "@/pages/user-list/CollectorList";

import styles from "./index.module.css";

type TabItems = "organization" | "collector";
const tabs: TabItem<TabItems>[] = [
    {
        key: "organization",
        label: "Organizations",
        children: <OrganizationList />,
    },
    {
        key: "collector",
        label: "Collectors",
        children: <CollectorList />,
    },
];

export default function HomePage() {
    return (
        <main className={styles["container"]}>
            <h2>Home</h2>

            <Tabs<TabItems> initialKey="organization" tabs={tabs} />
        </main>
    );
}
