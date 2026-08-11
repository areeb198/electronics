import React, { useState, useEffect } from 'react';

export default function Sales() {
  const [sales, setSales] = useState([]);
  const [search, setSearch] = useState('');
  const [saleType, setSaleType] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  useEffect(() => { loadSales(); }, []);

  const loadSales = async () => {
    const data = await window.api.getSales({ search, sale_type: saleType, date_from: dateFrom, date_to: dateTo });
    setSales(data);
  };

  const handleSearch = (e) => { e.preventDefault(); loadSales(); };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Sales History</h1>

      <div className="card">
        <form onSubmit={handleSearch} className="grid grid-cols-1 md:grid-cols-5 gap-3">
          <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} className="input-field" placeholder="Search invoice, customer, serial..." />
          <select value={saleType} onChange={(e) => setSaleType(e.target.value)} className="select-field">
            <option value="">All Types</option>
            <option value="cash">Cash</option>
            <option value="qist">Qist</option>
            <option value="exchange">Exchange</option>
          </select>
          <input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} className="input-field" placeholder="From" />
          <input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} className="input-field" placeholder="To" />
          <button type="submit" className="btn-primary">Search</button>
        </form>
      </div>

      <div className="card table-container">
        <table>
          <thead>
            <tr><th>Invoice #</th><th>Date</th><th>Customer</th><th>Product</th><th>Serial #</th><th>Type</th><th>Total</th><th>Paid</th></tr>
          </thead>
          <tbody>
            {sales.map(s => (
              <tr key={s.id}>
                <td className="font-mono text-xs">{s.invoice_number}</td>
                <td>{new Date(s.created_at).toLocaleDateString()}</td>
                <td>{s.customer_name || 'Walk-in'}</td>
                <td>{s.brand} {s.model}</td>
                <td className="font-mono text-xs">{s.serial_number}</td>
                <td><span className={`badge-${s.sale_type === 'cash' ? 'success' : s.sale_type === 'qist' ? 'info' : 'warning'}`}>{s.sale_type}</span></td>
                <td className="font-semibold">Rs. {s.total_amount.toLocaleString()}</td>
                <td>Rs. {s.payment_received.toLocaleString()}</td>
              </tr>
            ))}
            {sales.length === 0 && <tr><td colSpan="8" className="text-center py-8 text-gray-400">No sales found</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
