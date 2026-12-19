export type ResponsePage<T extends object> = {
    page: number;
    size: number;
    total_pages: number;
    total_rows: number;
    rows: T[];
};
