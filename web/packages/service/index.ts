// PERF: create a generic type to reduce the <Req and Res>?
type ServiceResponseKind = "empty" | "text" | "json";

type RequestParams = Record<string, string | number>;

type ServiceGetOption<K extends ServiceResponseKind> = {
    params?: RequestParams;
    kind?: K;
};
type ServicePostOption<B extends object, K extends ServiceResponseKind> = {
    body?: B;
    kind?: K;
};
type ServicePatchOption<B extends object, K extends ServiceResponseKind> = {
    body?: B;
    kind?: K;
};
type ServiceDeleteOption<B extends object> = {
    body?: B;
};

// Throws HTTP status when response is error.
class ServiceVisitor {
    private base: URL;
    private callbacks: Map<number, Set<() => void>> = new Map();
    constructor(base: URL) {
        this.base = base;
    }

    private parseRequestParams(params: RequestParams): string {
        const paramStr = Object.entries(params)
            .map(([k, v]) => `${k}=${v}`)
            .join("&");
        return paramStr === "" ? "" : `?${paramStr}`;
    }

    // Register the callback functions.
    public registerCallback(status: number, cb: () => void) {
        const set = this.callbacks.get(status) ?? new Set();
        set.add(cb);
        this.callbacks.set(status, set);
    }
    // Run the callbacks when status achieves.
    private executeCallback(status: number) {
        const set = this.callbacks.get(status) ?? new Set();
        for (const cb of set) {
            cb();
        }
    }

    async get(path: string, opts?: ServiceGetOption<"text">): Promise<string>;
    async get<R extends object>(path: string, opts?: ServiceGetOption<"json">): Promise<R>;
    public async get<R extends object>(
        path: string,
        opts?: ServiceGetOption<Exclude<ServiceResponseKind, "empty">>,
    ): Promise<string | R> {
        const { kind = "json", params = {} } = opts ?? {};

        path += this.parseRequestParams(params);
        const url = new URL(path, this.base);

        const resp = await fetch(url, {
            method: "GET",
            credentials: "include",
        });
        if (!resp.ok) throw resp.status;

        this.executeCallback(resp.status);

        switch (kind) {
            case "text":
                return resp.text();
            case "json":
                return resp.json();
        }
    }

    // PERF: not sure if these 3 methods need overload for text response.
    async post<Req extends object>(
        path: string,
        opts?: ServicePostOption<Req, "empty">,
    ): Promise<void>;
    async post<Req extends object>(
        path: string,
        opts?: ServicePostOption<Req, "text">,
    ): Promise<string>;
    async post<Req extends object, Res extends object>(
        path: string,
        opts?: ServicePostOption<Req, "json">,
    ): Promise<Res>;
    public async post<Req extends object, Res extends object>(
        path: string,
        opts?: ServicePostOption<Req, ServiceResponseKind>,
    ): Promise<Res | string | void> {
        const { body, kind = "json" } = opts ?? {};

        const url = new URL(path, this.base);

        const resp = await fetch(url, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: body && JSON.stringify(body),
            credentials: "include",
        });
        if (!resp.ok) throw resp.status;

        this.executeCallback(resp.status);

        switch (kind) {
            case "empty":
                return;
            case "text":
                return await resp.text();
            case "json":
                return (await resp.json()) as Res;
        }
    }

    async patch<Req extends object>(
        path: string,
        opts?: ServicePatchOption<Req, "empty">,
    ): Promise<void>;
    async patch<Req extends object>(
        path: string,
        opts?: ServicePatchOption<Req, "text">,
    ): Promise<string>;
    async patch<Req extends object, Res extends object>(
        path: string,
        opts?: ServicePatchOption<Req, "json">,
    ): Promise<Res>;
    public async patch<Req extends object, Res extends object>(
        path: string,
        opts?: ServicePostOption<Req, ServiceResponseKind>,
    ): Promise<Res | string | void> {
        const { body, kind = "json" } = opts ?? {};

        const url = new URL(path, this.base);

        const resp = await fetch(url, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: body && JSON.stringify(body),
            credentials: "include",
        });
        if (!resp.ok) throw resp.status;

        this.executeCallback(resp.status);

        switch (kind) {
            case "empty":
                return;
            case "text":
                return await resp.text();
            case "json":
                return (await resp.json()) as Res;
        }
    }

    async delete<Req extends object>(path: string, opts: ServiceDeleteOption<Req>): Promise<void>;
    async delete(path: string): Promise<void>;
    public async delete<Req extends object>(
        path: string,
        opts?: ServiceDeleteOption<Req>,
    ): Promise<void> {
        const { body } = opts ?? {};

        const url = new URL(path, this.base);

        const resp = await fetch(url, {
            method: "DELETE",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body),
            credentials: "include",
        });
        if (!resp.ok) throw resp.status;

        this.executeCallback(resp.status);

        if (resp.status === 204) return;
    }
}

const service = new ServiceVisitor(new URL("http://localhost:8080"));
// const service = new ServiceVisitor(new URL("http://192.168.88.225:8080"));
// service.registerCallback(401, () => {
//     console.log("LOG OUT!!");
// });
export default service;
