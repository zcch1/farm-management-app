import type { UserRole } from "../models/user";

export type RequestCreateUser = {
    organization_id?: string;
    email: string;
    password: string;
    name: string;
    role?: UserRole;
};

export type RequestUpdatePassword = {
    current_password: string;
    new_password: string;
};

export type RequestUpdateUser = {
    organization_id?: string;
    email?: string;
    name?: string;
    role?: UserRole;
};
