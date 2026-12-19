import DashboardSection from "@/components/dashboard/dashboard-section";

export default function SellerProfilePage() {
  return (
    <DashboardSection
      title="Seller Profile"
      description="Manage your seller account and store information."
      actions={[
        { label: "Manage Products", href: "/dashboard/seller/products" },
        { label: "Back to Dashboard", href: "/dashboard/seller" },
      ]}
      columns={["Field", "Information", "Action"]}
      emptyMessage="Your seller information will appear here."
    />
  );
}