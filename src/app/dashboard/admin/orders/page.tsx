import DashboardSection from "@/components/dashboard/dashboard-section";

export default function AdminOrdersPage() {
  return (
    <DashboardSection
      title="Order Management"
      description="Monitor and manage all marketplace transactions."
      stats={[
        { label: "Total Orders", value: "—", detail: "All platform orders" },
        { label: "Pending", value: "—", detail: "Awaiting processing" },
        { label: "Completed", value: "—", detail: "Successfully completed" },
        { label: "Cancelled", value: "—", detail: "Cancelled orders" },
      ]}
      columns={["Order ID", "Buyer", "Seller", "Amount", "Payment", "Status", "Actions"]}
      emptyMessage="No orders found."
    />
  );
}