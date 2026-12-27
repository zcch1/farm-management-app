import type { User, UserRole } from "../models/user";
import type { Organization } from "../models/organization";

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

export type ResponseMe = {
    user: User;
    organization?: Organization;
};
