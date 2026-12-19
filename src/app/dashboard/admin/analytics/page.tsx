import DashboardSection from "@/components/dashboard/dashboard-section";

export default function AdminAnalyticsPage() {
  return (
    <DashboardSection
      title="Platform Analytics"
      description="Monitor marketplace performance and business growth."
      stats={[
        { label: "Total Revenue", value: "—", detail: "Overall platform revenue" },
        { label: "Total Sales", value: "—", detail: "Completed transactions" },
        { label: "New Users", value: "—", detail: "Recently registered users" },
        { label: "Products", value: "—", detail: "Total listed products" },
      ]}
      columns={["Metric", "Current Period", "Previous Period", "Growth"]}
      emptyMessage="Analytics data will appear here after transactions are recorded."
    />
  );
}