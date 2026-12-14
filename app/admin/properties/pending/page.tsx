import AdminPropertiesManager from "@/components/admin/AdminPropertiesManager";

export default function AdminPendingPropertiesPage() {
  return (
    <AdminPropertiesManager
      fixedApprovalStatus="PENDING_GROUP"
      pageTitle="Pending Property Approvals"
      pageSubtitle="Listings submitted by private owners and channel partners awaiting compliance audit, 30-year encumbrance search, and administrative signoff."
    />
  );
}
