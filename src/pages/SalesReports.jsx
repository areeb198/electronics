import React, { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const COLORS = ['#3b82f6', '#22c55e', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

export default function SalesReports() {
  const [report, setReport] = useState(null);
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  useEffect(() => { loadReport(); }, []);

  const loadReport = async () => {
    const data = await window.api.getSalesReport({ date_from: dateFrom, date_to: dateTo });
    setReport(data);
  };

  if (!report) return <div className="text-center py-8">Loading...</div>;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Sales Reports</h1>

      <div className="card">
        <div className="flex gap-3 items-end">
          <div><label className="block text-sm text-gray-600 mb-1">From</label><input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} className="input-field" /></div>
          <div><label className="block text-sm text-gray-600 mb-1">To</label><input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} className="input-field" /></div>
          <button onClick={loadReport} className="btn-primary">Generate</button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="card text-center"><p className="text-sm text-gray-500">Total Sales</p><p className="text-3xl font-bold">{report.totalSales}</p></div>
        <div className="card text-center"><p className="text-sm text-gray-500">Total Revenue</p><p className="text-3xl font-bold text-green-600">Rs. {report.totalRevenue.toLocaleString()}</p></div>
        <div className="card text-center"><p className="text-sm text-gray-500">Cash Sales</p><p className="text-3xl font-bold text-blue-600">Rs. {report.totalCash.toLocaleString()}</p></div>
        <div className="card text-center"><p className="text-sm text-gray-500">Qist Sales</p><p className="text-3xl font-bold text-purple-600">Rs. {report.totalQist.toLocaleString()}</p></div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h3 className="font-semibold mb-4">Daily Sales</h3>
          {report.dailySales.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={report.dailySales.slice(0, 14).reverse()}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="total_amount" fill="#3b82f6" name="Revenue" />
              </BarChart>
            </ResponsiveContainer>
          ) : <p className="text-center py-8 text-gray-400">No data</p>}
        </div>

        <div className="card">
          <h3 className="font-semibold mb-4">Brand-wise Sales</h3>
          {report.brandSales.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie data={report.brandSales} dataKey="total_amount" nameKey="brand" cx="50%" cy="50%" outerRadius={100} label={({ brand, percent }) => `${brand} ${(percent * 100).toFixed(0)}%`}>
                  {report.brandSales.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          ) : <p className="text-center py-8 text-gray-400">No data</p>}
        </div>
      </div>

      <div className="card table-container">
        <h3 className="font-semibold mb-4">Category-wise Sales</h3>
        <table>
          <thead><tr><th>Category</th><th>Count</th><th>Total Amount</th></tr></thead>
          <tbody>
            {report.categorySales.map(c => (
              <tr key={c.category}><td className="font-medium">{c.category}</td><td>{c.count}</td><td>Rs. {c.total_amount.toLocaleString()}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
