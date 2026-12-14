import AdminPropertiesManager from "@/components/admin/AdminPropertiesManager";

export default function AdminRejectedPropertiesPage() {
  return (
    <AdminPropertiesManager
      fixedApprovalStatus="REJECTED"
      pageTitle="Rejected Property Listings"
      pageSubtitle="Listings denied publication due to regulatory discrepancies, missing DTCP/Khata documentation, or encumbrance issues."
    />
  );
}
