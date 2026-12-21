import { ChevronFirst, ChevronLast, ChevronLeft, ChevronRight } from "lucide-react";
import styles from "./index.module.css";

type Props = {
    page: number;
    pageSize: number;
    totalPages: number;
    onPageChange: (nextPage: number) => void;
};

export default function Pagination(props: Props) {
    const toFirstPage = () => {
        if (props.page <= 0) return;
        props.onPageChange(0);
    };
    const toLastPage = () => {
        if (props.page + 1 >= props.totalPages) return;
        props.onPageChange(props.totalPages - 1);
    };

    const toPrevPage = () => {
        if (props.page <= 0) return;
        props.onPageChange(props.page - 1);
    };
    const toNextPage = () => {
        if (props.page + 1 >= props.totalPages) return;
        props.onPageChange(props.page + 1);
    };

    return (
        <div className={styles["pagination"]}>
            <ChevronFirst
                className={props.page <= 0 ? styles["disabled"] : ""}
                onClick={toFirstPage}
            />
            <ChevronLeft
                className={props.page <= 0 ? styles["disabled"] : ""}
                onClick={toPrevPage}
            />

            <span>
                {props.page + 1} / {props.totalPages}
            </span>

            <ChevronRight
                className={props.page + 1 >= props.totalPages ? styles["disabled"] : ""}
                onClick={toNextPage}
            />
            <ChevronLast
                className={props.page + 1 >= props.totalPages ? styles["disabled"] : ""}
                onClick={toLastPage}
            />

            <span>{props.pageSize} / Page</span>
        </div>
    );
}
