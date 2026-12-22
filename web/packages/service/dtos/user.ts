import type { User, UserRole } from "../models/user";

export type RequestCreateUser = {
    organization_id: string;
    email: string;
    password: string;
    name: string;
    role: UserRole;
};

export type RequestUpdatePassword = {
    current_password: string;
    new_password: string;
};

export type RquestUpdateUser = {
    organization_id: string;
    email: string;
    name: string;
    role: UserRole;
};
