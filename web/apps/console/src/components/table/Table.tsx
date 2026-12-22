import styles from "./index.module.css";
import Pagination from "./Pagination";

// Table types including columns and rows.
type ColumnDef<T extends RowBaseType, K extends string = never> = {
    key: (keyof T & string) | K;
    width?: number;
    head: () => React.ReactNode;
    body: (row: T, index: number) => React.ReactNode;
};
type RowBaseType = {
    id: string;
};

export type Columns<T extends RowBaseType, K extends string = never> = ColumnDef<T, K>[];

// Component property type.
type Props<T extends RowBaseType, K extends string = never> = {
    cols: Columns<T, K>;
    rows: T[];

    page: number;
    pageSize: number;
    totalPages: number;
    totalRows: number;
    onPageChange: (nextPage: number) => void;

    loading?: boolean;
    loadingFallback?: React.ReactNode;

    error?: boolean;
    errorFallback?: React.ReactNode;

    emptyFallback?: React.ReactNode;
};

const DEFAULT_COLUMN_WIDTH = 80;

export default function Table<T extends RowBaseType, K extends string = never>(props: Props<T, K>) {
    const rowSize = props.rows.length;

    // Layouts.
    const renderColgroup = () => (
        <colgroup>
            {props.cols.map((c) => (
                <col key={c.key} style={{ width: c.width ?? DEFAULT_COLUMN_WIDTH }} />
            ))}
        </colgroup>
    );

    // Calculate the minimum width of the table,
    // make the table scrollable
    // when the screen width is smaller than that,
    const totalWidth = props.cols.reduce(
        (acc, cur) => acc + (cur.width ?? DEFAULT_COLUMN_WIDTH),
        0,
    );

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
                                {props.rows.map((r, idx) => (
                                    <tr key={r.id}>
                                        {props.cols.map((c) => (
                                            <td key={c.key}>
                                                <div className={styles["td_content"]}>
                                                    {c.body(r, idx)}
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
                    <span>Total: </span>
                    <span>{props.totalRows}</span>
                </div>

                <Pagination
                    page={props.page}
                    pageSize={props.pageSize}
                    totalPages={props.totalPages}
                    onPageChange={props.onPageChange}
                />
            </footer>
        </div>
    );
}
