import type { RouteObject } from "react-router";

import OrganizationPage from "@/pages/organization/OrganizationPage";
// import DashboardPage from "@/pages/dashboard/DashboardPage";
// import UserPage from "@/pages/user/UserPage";

import { createBrowserRouter, Outlet } from "react-router";
import Layout from "@/layout/Layout";
import LoginPage from "@/pages/auth/LoginPage";
import NotFoundPage from "@/pages/not-found/NotFoundPage";
import { checkAuth, checkGuest } from "./loaders";

import {
    // LayoutDashboard, UserPen,
    UserGroup,
} from "lucide-react";

type AppHandle = {
    nav: string;
    label: string;
    icon: React.ReactNode;
};
type AppRouteObject = RouteObject & {
    handle: AppHandle;
};

export const appRoutes: AppRouteObject[] = [
    // {
    //     index: true,
    //     Component: DashboardPage,
    //     handle: {
    //         nav: "/",
    //         label: "Dashboard",
    //         icon: <LayoutDashboard />,
    //     },
    // },
    // {
    //     path: "organization",
    //     Component: OrganizationPage,
    //     handle: {
    //         nav: "/organization",
    //         label: "Organization",
    //         icon: <UserGroup />,
    //     },
    // },
    {
        index: true,
        Component: OrganizationPage,
        handle: {
            nav: "/",
            label: "Home",
            icon: <UserGroup />,
        },
    },
];

const routes: RouteObject[] = [
    {
        path: "/",
        Component: Layout,
        children: appRoutes,
        loader: checkAuth,
    },
    {
        path: "/login",
        Component: LoginPage,
        loader: checkGuest,
    },
    {
        path: "*",
        Component: NotFoundPage,
    },
];

// This project is lightweight until now, the hydration is fast.
// So we setup the `HydrateFallback` to an empty element
// to avoiding the UI flicker.
export const router = createBrowserRouter([
    {
        path: "/",
        element: <Outlet />,
        HydrateFallback: () => <></>,
        children: routes,
    },
]);
