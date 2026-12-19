import DashboardSection from "@/components/dashboard/dashboard-section";

export default function SellerDashboard() {
  return (
    <DashboardSection
      title="Seller Dashboard"
      description="Manage your store, products and customer orders."
      stats={[
        { label: "Total Products", value: "—", detail: "Products in your store" },
        { label: "Total Orders", value: "—", detail: "Orders received" },
        { label: "Total Revenue", value: "—", detail: "Your sales revenue" },
        { label: "Pending Orders", value: "—", detail: "Orders to process" },
      ]}
      actions={[
        { label: "Add New Product", href: "/dashboard/seller/products/new" },
        { label: "My Products", href: "/dashboard/seller/products" },
        { label: "Manage Orders", href: "/dashboard/seller/orders" },
        { label: "My Profile", href: "/dashboard/seller/profile" },
      ]}
      columns={["Order ID", "Product", "Customer", "Amount", "Status"]}
      emptyMessage="No customer orders received yet."
    />
  );
}