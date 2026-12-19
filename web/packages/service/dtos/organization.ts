import type { Organization } from "../models/organization";

export type RequestCreateOrganization = {
    name: string;
    location: string;
};

export type RequestUpdateOrganization = RequestCreateOrganization;

export type ResponseOrganization = Organization;
