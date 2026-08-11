import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

export default function Dashboard() {
  const [stats, setStats] = useState({ products: 0, customers: 0, salesToday: 0, revenueToday: 0 });
  const [qistDash, setQistDash] = useState(null);
  const [expiringWarranty, setExpiringWarranty] = useState([]);
  const [recentSales, setRecentSales] = useState([]);
  const [overduePayments, setOverduePayments] = useState([]);

  useEffect(() => { loadDashboard(); }, []);

  const loadDashboard = async () => {
    try {
      const [products, customers, sales, qistDash, warranty, overdue] = await Promise.all([
        window.api.getProducts({ status: 'in_stock' }),
        window.api.getCustomers(),
        window.api.getSales(),
        window.api.getQistDashboard(),
        window.api.getWarrantyExpiringSoon(30),
        window.api.getOverdueQistPayments(),
      ]);
      const today = new Date().toISOString().split('T')[0];
      const todaySales = sales.filter(s => s.created_at.startsWith(today));
      setStats({
        products: products.length,
        customers: customers.length,
        salesToday: todaySales.length,
        revenueToday: todaySales.reduce((sum, s) => sum + s.total_amount, 0),
      });
      setQistDash(qistDash);
      setExpiringWarranty(warranty);
      setRecentSales(sales.slice(0, 5));
      setOverduePayments(overdue.slice(0, 5));
    } catch (err) {
      console.error('Dashboard load error:', err);
    }
  };

  const statCards = [
    { label: 'In Stock', value: stats.products, color: 'bg-blue-600', link: '/products' },
    { label: 'Customers', value: stats.customers, color: 'bg-emerald-600', link: '/customers' },
    { label: 'Sales Today', value: stats.salesToday, color: 'bg-violet-600', link: '/sales' },
    { label: 'Revenue Today', value: `Rs. ${stats.revenueToday.toLocaleString()}`, color: 'bg-amber-600', link: '/reports/sales' },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold text-slate-800">Dashboard</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card, i) => (
          <Link key={i} to={card.link} className="bg-white border border-slate-200 rounded-lg p-5 hover:shadow-md transition-shadow">
            <p className="text-xs text-slate-500 uppercase tracking-wide font-medium">{card.label}</p>
            <p className="text-2xl font-bold mt-1 text-slate-800">{card.value}</p>
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200 rounded-lg p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-slate-800">Qist Overview</h2>
            <Link to="/qist-plans" className="text-blue-600 text-xs hover:underline">View All</Link>
          </div>
          {qistDash ? (
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-blue-50 border border-blue-100 p-3 rounded-lg">
                <p className="text-[11px] text-blue-600 uppercase font-medium">Active Plans</p>
                <p className="text-xl font-bold text-blue-700">{qistDash.activePlans}</p>
              </div>
              <div className="bg-emerald-50 border border-emerald-100 p-3 rounded-lg">
                <p className="text-[11px] text-emerald-600 uppercase font-medium">Collected</p>
                <p className="text-xl font-bold text-emerald-700">Rs. {qistDash.totalCollected.toLocaleString()}</p>
              </div>
              <div className="bg-amber-50 border border-amber-100 p-3 rounded-lg">
                <p className="text-[11px] text-amber-600 uppercase font-medium">Pending</p>
                <p className="text-xl font-bold text-amber-700">Rs. {qistDash.totalPending.toLocaleString()}</p>
              </div>
              <div className="bg-red-50 border border-red-100 p-3 rounded-lg">
                <p className="text-[11px] text-red-600 uppercase font-medium">Overdue</p>
                <p className="text-xl font-bold text-red-700">{qistDash.overdueCount}</p>
              </div>
            </div>
          ) : (
            <div className="text-center py-8 text-slate-400">Loading...</div>
          )}
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-slate-800">Warranty Expiring (30 days)</h2>
            <Link to="/warranty" className="text-blue-600 text-xs hover:underline">View All</Link>
          </div>
          {expiringWarranty.length > 0 ? (
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {expiringWarranty.map(p => (
                <div key={p.id} className="flex items-center justify-between p-2.5 bg-amber-50 border border-amber-100 rounded-lg">
                  <div>
                    <p className="text-sm font-medium text-slate-700">{p.brand} {p.model}</p>
                    <p className="text-[11px] text-slate-500">SN: {p.serial_number}</p>
                  </div>
                  <span className="text-[11px] font-medium bg-amber-100 text-amber-700 px-2 py-0.5 rounded">{p.warranty_end_date}</span>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-slate-400">No warranties expiring soon</div>
          )}
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-slate-800">Recent Sales</h2>
            <Link to="/sales" className="text-blue-600 text-xs hover:underline">View All</Link>
          </div>
          {recentSales.length > 0 ? (
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {recentSales.map(s => (
                <div key={s.id} className="flex items-center justify-between p-2.5 bg-slate-50 border border-slate-100 rounded-lg">
                  <div>
                    <p className="text-sm font-medium text-slate-700">{s.brand} {s.model}</p>
                    <p className="text-[11px] text-slate-500">{s.customer_name || 'Walk-in'}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-slate-800">Rs. {s.total_amount.toLocaleString()}</p>
                    <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded ${s.sale_type === 'cash' ? 'bg-emerald-100 text-emerald-700' : 'bg-blue-100 text-blue-700'}`}>{s.sale_type}</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-slate-400">No sales yet</div>
          )}
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-slate-800">Overdue Payments</h2>
            <Link to="/qist-collection" className="text-blue-600 text-xs hover:underline">Collect</Link>
          </div>
          {overduePayments.length > 0 ? (
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {overduePayments.map(p => (
                <div key={p.id} className="flex items-center justify-between p-2.5 bg-red-50 border border-red-100 rounded-lg">
                  <div>
                    <p className="text-sm font-medium text-slate-700">{p.customer_name}</p>
                    <p className="text-[11px] text-slate-500">Due: {p.due_date}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-red-600">Rs. {(p.amount - p.amount_paid).toLocaleString()}</p>
                    <p className="text-[11px] text-red-500">#{p.installment_number}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-slate-400">No overdue payments</div>
          )}
        </div>
      </div>
    </div>
  );
}
