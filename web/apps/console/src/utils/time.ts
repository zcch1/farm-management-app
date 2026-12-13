function padTime(time: number) {
    return time.toString().padStart(2, "0");
}

type DateFormat = "yyyy-mm-dd hh:mm:ss" | "yyyy-mm-dd";
export function getDateFromStr(str: string, format: DateFormat = "yyyy-mm-dd hh:mm:ss") {
    const date = new Date(str);

    const y = date.getFullYear();
    const m = padTime(date.getMonth() + 1);
    const d = padTime(date.getDate());
    const h = date.getHours();
    const min = date.getMinutes();
    const s = date.getSeconds();

    switch (format) {
        case "yyyy-mm-dd hh:mm:ss":
            return `${y}-${m}-${d} ${h}:${min}:${s}`;
        case "yyyy-mm-dd":
            return `${y}-${m}-${d}`;
    }
}
