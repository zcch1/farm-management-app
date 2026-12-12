import type { RouteObject } from "react-router";

import DashboardPage from "@/pages/dashboard/DashboardPage";
import OrganizationPage from "@/pages/organization/OrganizationPage";
import UserPage from "@/pages/user/UserPage";

import { createBrowserRouter, Outlet } from "react-router";
import Layout from "@/layout/Layout";
import LoginPage from "@/pages/auth/LoginPage";
import NotFoundPage from "@/pages/not-found/NotFoundPage";
import { checkAuth, checkGuest } from "./loaders";

import { LayoutDashboard, UserGroup, UserPen } from "lucide-react";

type AppHandle = {
    nav: string;
    label: string;
    icon: React.ReactNode;
};
type AppRouteObject = RouteObject & {
    handle: AppHandle;
};

export const appRoutes: AppRouteObject[] = [
    {
        index: true,
        Component: DashboardPage,
        handle: {
            nav: "/",
            label: "Dashboard",
            icon: <LayoutDashboard />,
        },
    },
    {
        path: "organization",
        Component: OrganizationPage,
        handle: {
            nav: "/organization",
            label: "Organization",
            icon: <UserGroup />,
        },
    },
    {
        path: "user",
        Component: UserPage,
        handle: {
            nav: "/user",
            label: "User",
            icon: <UserPen />,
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
