import React, { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function InventoryReport() {
  const [report, setReport] = useState(null);

  useEffect(() => { loadReport(); }, []);

  const loadReport = async () => {
    const data = await window.api.getInventoryReport();
    setReport(data);
  };

  if (!report) return <div className="text-center py-8">Loading...</div>;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Inventory Report</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="card text-center bg-blue-50">
          <p className="text-sm text-blue-600">Products In Stock</p>
          <p className="text-4xl font-bold text-blue-700">{report.inStock.count}</p>
          <p className="text-sm text-blue-500 mt-1">Value: Rs. {report.inStock.value.toLocaleString()}</p>
        </div>
        <div className="card text-center bg-green-50">
          <p className="text-sm text-green-600">Products Sold</p>
          <p className="text-4xl font-bold text-green-700">{report.sold.count}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h3 className="font-semibold mb-4">Brand-wise Stock</h3>
          {report.brandWise.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={report.brandWise}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="brand" tick={{ fontSize: 12 }} />
                <YAxis />
                <Tooltip />
                <Bar dataKey="count" fill="#3b82f6" name="Products" />
              </BarChart>
            </ResponsiveContainer>
          ) : <p className="text-center py-8 text-gray-400">No stock</p>}
        </div>

        <div className="card">
          <h3 className="font-semibold mb-4">Category-wise Stock</h3>
          <table className="w-full text-sm">
            <thead><tr className="border-b"><th className="text-left py-2">Category</th><th className="text-right py-2">Count</th></tr></thead>
            <tbody>
              {report.categoryWise.map(c => (
                <tr key={c.category} className="border-b"><td className="py-2 font-medium">{c.category}</td><td className="text-right">{c.count}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
