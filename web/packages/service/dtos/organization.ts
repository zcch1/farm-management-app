import type { Organization } from "../models/organization";

export type RequestCreateOrganization = {
    name: string;
    location: string;
};

export type RequestUpdateOrganization = RequestCreateOrganization;

export type ResponseOrganization = Organization;

// Organization batch action requests.
export type RequestDeleteOrganizationBatch = {
    ids: string[];
};

export type RequestUpdateOrganizationBatch = {
    items: Omit<Organization, "created_at">[];
};
