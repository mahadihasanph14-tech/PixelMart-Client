import DashboardSection from "@/components/dashboard/dashboard-section";

export default function SellerProductsPage() {
  return (
    <DashboardSection
      title="My Products"
      description="View and manage all products listed in your store."
      stats={[
        { label: "Total Products", value: "—", detail: "All listed products" },
        { label: "Active", value: "—", detail: "Currently published" },
        { label: "Pending", value: "—", detail: "Awaiting approval" },
        { label: "Rejected", value: "—", detail: "Products not approved" },
      ]}
      actions={[
        { label: "Add New Product", href: "/dashboard/seller/products/new" },
      ]}
      columns={["Product", "Category", "Price", "Stock", "Status", "Actions"]}
      emptyMessage="You haven't added any products yet."
    />
  );
}