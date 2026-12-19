import DashboardSection from "@/components/dashboard/dashboard-section";

export default function AdminDashboard() {
  return (
    <DashboardSection
      title="Admin Dashboard"
      description="Monitor and manage the entire PixelMart marketplace."
      stats={[
        { label: "Total Users", value: "—", detail: "Registered platform users" },
        { label: "Total Products", value: "—", detail: "All marketplace products" },
        { label: "Total Orders", value: "—", detail: "All customer orders" },
        { label: "Total Revenue", value: "—", detail: "Marketplace revenue" },
      ]}
      actions={[
        { label: "Manage Users", href: "/dashboard/admin/users" },
        { label: "Manage Products", href: "/dashboard/admin/products" },
        { label: "Manage Orders", href: "/dashboard/admin/orders" },
        { label: "View Analytics", href: "/dashboard/admin/analytics" },
      ]}
      columns={["Activity", "User", "Date", "Details", "Status"]}
      emptyMessage="Platform activities will appear here."
    />
  );
}