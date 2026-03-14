export default function AdminDashboardPage() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {/* KPI Cards Placeholder */}
        {['Total Revenue', 'Orders', 'Active Products', 'Customers'].map((kpi, i) => (
          <div key={i} className="bg-white p-6 rounded-xl border shadow-sm">
            <h3 className="text-sm font-medium text-slate-500 mb-2">{kpi}</h3>
            <p className="text-2xl font-bold text-slate-800">--</p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-xl border shadow-sm p-6 min-h-[400px]">
        <h2 className="text-lg font-semibold mb-4">Recent Orders</h2>
        <div className="text-center text-slate-500 py-20">
          Order tracking will appear here
        </div>
      </div>
    </div>
  );
}
