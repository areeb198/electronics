import React, { useState, useEffect } from 'react';

export default function WarrantyReports() {
  const [expiring30, setExpiring30] = useState([]);
  const [expiring90, setExpiring90] = useState([]);
  const [claims, setClaims] = useState([]);
  const [activeTab, setActiveTab] = useState('expiring');

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    const [e30, e90, c] = await Promise.all([
      window.api.getWarrantyExpiringSoon(30),
      window.api.getWarrantyExpiringSoon(90),
      window.api.getWarrantyClaims()
    ]);
    setExpiring30(e30);
    setExpiring90(e90);
    setClaims(c);
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Warranty Reports</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="card bg-yellow-50 text-center cursor-pointer" onClick={() => setActiveTab('expiring')}>
          <p className="text-sm text-yellow-600">Expiring in 30 Days</p>
          <p className="text-3xl font-bold text-yellow-700">{expiring30.length}</p>
        </div>
        <div className="card bg-orange-50 text-center cursor-pointer" onClick={() => setActiveTab('expiring90')}>
          <p className="text-sm text-orange-600">Expiring in 90 Days</p>
          <p className="text-3xl font-bold text-orange-700">{expiring90.length}</p>
        </div>
        <div className="card bg-blue-50 text-center cursor-pointer" onClick={() => setActiveTab('claims')}>
          <p className="text-sm text-blue-600">Total Claims</p>
          <p className="text-3xl font-bold text-blue-700">{claims.length}</p>
        </div>
      </div>

      <div className="flex gap-2">
        {['expiring', 'expiring90', 'claims'].map(tab => (
          <button key={tab} onClick={() => setActiveTab(tab)} className={`px-4 py-2 rounded-lg text-sm font-medium ${activeTab === tab ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-600'}`}>
            {tab === 'expiring' ? '30 Days' : tab === 'expiring90' ? '90 Days' : 'Claims'}
          </button>
        ))}
      </div>

      {activeTab === 'expiring' && (
        <div className="card table-container">
          <h3 className="font-semibold mb-4">Warranty Expiring in 30 Days</h3>
          <table>
            <thead><tr><th>Product</th><th>Serial #</th><th>Category</th><th>End Date</th></tr></thead>
            <tbody>
              {expiring30.map(p => (
                <tr key={p.id}>
                  <td className="font-medium">{p.brand} {p.model}</td>
                  <td className="font-mono text-xs">{p.serial_number}</td>
                  <td>{p.category}</td>
                  <td><span className="badge-warning">{p.warranty_end_date}</span></td>
                </tr>
              ))}
              {expiring30.length === 0 && <tr><td colSpan="4" className="text-center py-8 text-gray-400">No warranties expiring in 30 days</td></tr>}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'expiring90' && (
        <div className="card table-container">
          <h3 className="font-semibold mb-4">Warranty Expiring in 90 Days</h3>
          <table>
            <thead><tr><th>Product</th><th>Serial #</th><th>Category</th><th>End Date</th></tr></thead>
            <tbody>
              {expiring90.map(p => (
                <tr key={p.id}>
                  <td className="font-medium">{p.brand} {p.model}</td>
                  <td className="font-mono text-xs">{p.serial_number}</td>
                  <td>{p.category}</td>
                  <td><span className="badge-warning">{p.warranty_end_date}</span></td>
                </tr>
              ))}
              {expiring90.length === 0 && <tr><td colSpan="4" className="text-center py-8 text-gray-400">No warranties expiring in 90 days</td></tr>}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'claims' && (
        <div className="card table-container">
          <h3 className="font-semibold mb-4">Warranty Claims</h3>
          <table>
            <thead><tr><th>Product</th><th>Serial #</th><th>Customer</th><th>Date</th><th>Issue</th><th>Status</th></tr></thead>
            <tbody>
              {claims.map(c => (
                <tr key={c.id}>
                  <td className="font-medium">{c.brand} {c.model}</td>
                  <td className="font-mono text-xs">{c.serial_number}</td>
                  <td>{c.customer_name || 'N/A'}</td>
                  <td>{c.claim_date}</td>
                  <td className="max-w-xs truncate">{c.issue_description}</td>
                  <td><span className={`badge-${c.status === 'pending' ? 'warning' : c.status === 'repaired' ? 'success' : 'danger'}`}>{c.status}</span></td>
                </tr>
              ))}
              {claims.length === 0 && <tr><td colSpan="6" className="text-center py-8 text-gray-400">No warranty claims</td></tr>}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
