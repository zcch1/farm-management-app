import type { ResourceFields } from "@/components/resouce/type";
import { FORM_TEXT_RULE } from "@/constants";

export function getCreateUserResource(): ResourceFields[] {
    return [
        {
            name: "email",
            label: "Email",
            // PERF: use the email regexp to match this input.
            rules: FORM_TEXT_RULE,
        },
        {
            name: "name",
            label: "Name (min=3, max=30)",
            rules: FORM_TEXT_RULE,
        },
        {
            name: "role",
            label: "Role",
            // PERF: add a select to the form component.
            rules: FORM_TEXT_RULE,
        },
    ];
}
