import { useState } from "react";
import styles from "./index.module.css";

export type TabItem<T extends string> = {
    key: T;
    label: string;
    children: React.ReactNode;
};

type Props<T extends string> = {
    initialKey: T;
    tabs: TabItem<T>[];
};

export default function Tabs<T extends string>(props: Props<T>) {
    const [selected, setSelected] = useState<TabItem<T>["key"]>(props.initialKey);
    const selectedTab = props.tabs.find((tab) => tab.key === selected);

    return (
        <main className={styles["container"]}>
            <section className={styles["selectors"]}>
                {props.tabs.map((tab) => (
                    <button
                        key={tab.key}
                        className={[
                            styles["selector"],
                            tab.key === selected && styles["active"],
                        ].join(" ")}
                        onClick={() => setSelected(tab.key)}
                    >
                        {tab.label}
                    </button>
                ))}
            </section>
            {selectedTab && <section className={styles["content"]}>{selectedTab.children}</section>}
        </main>
    );
}
