import DashboardSection from "@/components/dashboard/dashboard-section";

export default function AdminUsersPage() {
  return (
    <DashboardSection
      title="User Management"
      description="View and manage all registered PixelMart users."
      stats={[
        { label: "Total Users", value: "—", detail: "All registered users" },
        { label: "Buyers", value: "—", detail: "Customer accounts" },
        { label: "Sellers", value: "—", detail: "Seller accounts" },
        { label: "Admins", value: "—", detail: "Administrator accounts" },
      ]}
      columns={["Name", "Email", "Role", "Joined Date", "Status", "Actions"]}
      emptyMessage="No users found."
    />
  );
}