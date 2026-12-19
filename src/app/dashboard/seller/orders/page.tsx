import DashboardSection from "@/components/dashboard/dashboard-section";

export default function SellerOrdersPage() {
  return (
    <DashboardSection
      title="Customer Orders"
      description="Manage orders placed by your customers."
      stats={[
        { label: "Total Orders", value: "—", detail: "All received orders" },
        { label: "Pending", value: "—", detail: "Awaiting processing" },
        { label: "Completed", value: "—", detail: "Successfully completed" },
        { label: "Revenue", value: "—", detail: "Total sales amount" },
      ]}
      columns={["Order ID", "Customer", "Product", "Quantity", "Amount", "Status", "Action"]}
      emptyMessage="You haven't received any orders yet."
    />
  );
}