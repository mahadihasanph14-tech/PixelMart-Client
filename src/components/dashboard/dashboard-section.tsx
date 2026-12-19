type DashboardSectionProps = {
  title: string;
  description: string;
  stats?: { label: string; value: string; detail: string }[];
  actions?: { label: string; href: string }[];
  columns?: string[];
  rows?: (string | number)[][];
  emptyMessage?: string;
};

export default function DashboardSection({
  title,
  description,
  stats = [],
  actions = [],
  columns = [],
  rows = [],
  emptyMessage = "No data available yet.",
}: DashboardSectionProps) {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">{title}</h1>
        <p className="mt-2 pm-muted">{description}</p>
      </div>

      {stats.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((item) => (
            <div
              key={item.label}
              className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900"
            >
              <p className="text-sm pm-muted">{item.label}</p>
              <h2 className="mt-3 text-3xl font-bold">{item.value}</h2>
              <p className="mt-2 text-xs pm-muted">{item.detail}</p>
            </div>
          ))}
        </div>
      )}

      {actions.length > 0 && (
        <section>
          <h2 className="mb-4 text-xl font-bold">Quick Actions</h2>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {actions.map((action) => (
              <a
                key={action.href}
                href={action.href}
                className="rounded-xl border border-gray-200 bg-white p-5 font-semibold transition hover:border-orange-400 hover:text-orange-500 dark:border-gray-800 dark:bg-gray-900"
              >
                {action.label} →
              </a>
            ))}
          </div>
        </section>
      )}

      {columns.length > 0 && (
        <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
          <div className="border-b border-gray-200 p-5 dark:border-gray-800">
            <h2 className="text-lg font-bold">Recent Orders</h2>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 dark:bg-gray-800">
                <tr>
                  {columns.map((column) => (
                    <th
                      key={column}
                      className="whitespace-nowrap px-5 py-4 font-semibold"
                    >
                      {column}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {rows.length > 0 ? (
                  rows.map((row, index) => (
                    <tr
                      key={index}
                      className="border-t border-gray-100 dark:border-gray-800"
                    >
                      {row.map((cell, cellIndex) => (
                        <td
                          key={cellIndex}
                          className="whitespace-nowrap px-5 py-4"
                        >
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan={columns.length}
                      className="px-5 py-12 text-center pm-muted"
                    >
                      {emptyMessage}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}