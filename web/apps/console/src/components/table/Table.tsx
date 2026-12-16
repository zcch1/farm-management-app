import { useEffect, useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import styles from "./index.module.css";

// Table types including columns and rows.
type ColumnDef<T extends RowBaseType, K extends string = never> = {
    key: (keyof T & string) | K;
    width?: number;
    head: () => React.ReactNode;
    body: (row: T) => React.ReactNode;
};
type RowBaseType = {
    id: string;
};

export type Columns<T extends RowBaseType, K extends string = never> = ColumnDef<T, K>[];

// Component property type.
type Props<T extends RowBaseType, K extends string = never> = {
    cols: Columns<T, K>;
    rows: T[];
    totalRows: number;

    page: number;
    pageSize: number;
    totalPages: number;
    onPageChange: (nextPage: number) => void;

    loading?: boolean;
    loadingFallback?: React.ReactNode;
    error?: boolean;
    errorFallback?: React.ReactNode;
    emptyFallback?: React.ReactNode;

    selectable?: boolean;
    selectedIds?: Set<T["id"]>;
    onSelectionChange?: (ids: Set<string>) => void;
};

const DEFAULT_COLUMN_WIDTH = 80;
// Input checkbox size and 10px left margin.
const CHECKBOX_WIDTH = 13 + 10;

export default function Table<T extends RowBaseType, K extends string = never>(props: Props<T, K>) {
    const rowSize = props.rows.length;
    const idsSize = props.selectedIds?.size ?? 0;

    // Head checkbox status, including on/off/indeterminate.
    const allChecked = rowSize > 0 && rowSize === idsSize;
    const someChecked = idsSize > 0 && !allChecked;

    const headCheckboxRef = useRef<HTMLInputElement>(null);
    useEffect(() => {
        if (!headCheckboxRef.current) return;
        headCheckboxRef.current.indeterminate = someChecked;
    }, [someChecked]);

    // Layouts.
    // Checkbox for head and table body items.
    const renderColgroup = () => (
        <colgroup>
            {props.selectable && <col style={{ width: CHECKBOX_WIDTH }} />}
            {props.cols.map((c) => (
                <col key={c.key} style={{ width: c.width ?? DEFAULT_COLUMN_WIDTH }} />
            ))}
        </colgroup>
    );
    const renderHeadCheckbox = () => (
        <th>
            <input
                ref={headCheckboxRef}
                type="checkbox"
                checked={allChecked}
                onChange={() => {
                    if (allChecked) {
                        props.onSelectionChange?.(new Set());
                        return;
                    }
                    props.onSelectionChange?.(new Set(props.rows.map((r) => r.id)));
                }}
            />
        </th>
    );
    const renderItemCheckbox = (id: RowBaseType["id"]) => (
        <td>
            <input
                type="checkbox"
                checked={props.selectedIds?.has(id)}
                onChange={() => {
                    if (!props.selectedIds || !props.onSelectionChange) return;
                    const next = new Set(props.selectedIds);
                    next.has(id) ? next.delete(id) : next.add(id);
                    props.onSelectionChange(next);
                }}
            />
        </td>
    );

    // Calculate the minimum width of the table,
    // make the table scrollable
    // when the screen width is smaller than that,
    const totalWidth = props.cols.reduce(
        (acc, cur) => acc + (cur.width ?? DEFAULT_COLUMN_WIDTH),
        0,
    );

    // Render the footer.
    // Selected rows count.
    // Pagination.
    const toPrevPage = () => {
        if (props.page === 0) return;
        props.onPageChange(props.page - 1);
    };
    const toNextPage = () => {
        if (props.page + 1 === props.totalPages) return;
        props.onPageChange(props.page + 1);
    };

    return (
        <div className={styles["container"]}>
            {/** This `.table` can only scroll on vertical direction. */}
            {/** And the horizontal contents are hidden. */}
            <div className={styles["table"]}>
                {/** This table only contains the table head. */}
                {/** I don't want the whole table to be scrollable. */}
                {/** So the only way is to split the head and body. */}
                <table style={{ minWidth: totalWidth }}>
                    {/** `<colgroup />` is used for manage the width and column styles in table. */}
                    {renderColgroup()}
                    <thead>
                        <tr>
                            {props.selectable && renderHeadCheckbox()}
                            {props.cols.map((c) => (
                                <th key={c.key}>
                                    <div className={styles["th_content"]}>{c.head()}</div>
                                </th>
                            ))}
                        </tr>
                    </thead>
                </table>

                {/** This table is the really body content. */}
                {/** And I use overflow-y here to scroll horizontally. */}
                {/** But here is a thing, the `.table_body` container */}
                {/** should have `width: fit-content`, */}
                {/** otherwise, it's always shorter than the table content. */}
                {!props?.loading && rowSize > 0 && (
                    <div className={styles["table_body"]}>
                        <table>
                            {renderColgroup()}
                            <tbody>
                                {props.rows.map((r) => (
                                    <tr key={r.id}>
                                        {props.selectable && renderItemCheckbox(r.id)}
                                        {props.cols.map((c) => (
                                            <td key={c.key}>
                                                <div className={styles["td_content"]}>
                                                    {c.body(r)}
                                                </div>
                                            </td>
                                        ))}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {props.loading && props.loadingFallback}
                {props.error && props.errorFallback}
                {!props.loading && !props.error && rowSize === 0 && props.emptyFallback}
            </div>

            <footer>
                <div>
                    <span>Selected: </span>
                    <span>
                        {idsSize} / {props.totalRows}
                    </span>
                </div>

                <div className={styles["pagination"]}>
                    <ChevronLeft
                        className={props.page === 0 ? styles["disabled"] : ""}
                        onClick={toPrevPage}
                    />

                    <span>
                        {props.page + 1} / {props.totalPages}
                    </span>

                    <ChevronRight
                        className={props.page + 1 === props.totalPages ? styles["disabled"] : ""}
                        onClick={toNextPage}
                    />

                    <span>{props.pageSize} / Page</span>
                </div>
            </footer>
        </div>
    );
}
