import { useParams } from "react-router";

export default function OrganizationDetailPage() {
    const { oid } = useParams();

    return <div>Detail of OID:{oid}</div>;
}
