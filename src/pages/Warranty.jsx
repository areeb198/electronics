import React, { useState, useEffect } from 'react';
import Modal from '../components/common/Modal';

export default function Warranty() {
  const [claims, setClaims] = useState([]);
  const [products, setProducts] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ product_id: '', customer_id: '', claim_date: new Date().toISOString().split('T')[0], issue_description: '' });

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    const [c, p, cust] = await Promise.all([
      window.api.getWarrantyClaims(),
      window.api.getProducts({ status: 'sold' }),
      window.api.getCustomers()
    ]);
    setClaims(c);
    setProducts(p);
    setCustomers(cust);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    await window.api.addWarrantyClaim(form);
    setShowModal(false);
    setForm({ product_id: '', customer_id: '', claim_date: new Date().toISOString().split('T')[0], issue_description: '' });
    loadData();
  };

  const updateStatus = async (id, status) => {
    const resolution = prompt('Resolution notes (optional):');
    await window.api.updateWarrantyClaimStatus(id, status, resolution);
    loadData();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Warranty Claims</h1>
        <button onClick={() => setShowModal(true)} className="btn-primary">+ New Claim</button>
      </div>

      <div className="card table-container">
        <table>
          <thead>
            <tr>
              <th>Product</th>
              <th>Serial #</th>
              <th>Customer</th>
              <th>Claim Date</th>
              <th>Issue</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {claims.map(c => (
              <tr key={c.id}>
                <td className="font-medium">{c.brand} {c.model}</td>
                <td className="font-mono text-xs">{c.serial_number}</td>
                <td>{c.customer_name || 'N/A'}</td>
                <td>{c.claim_date}</td>
                <td className="max-w-xs truncate">{c.issue_description}</td>
                <td>
                  <span className={`badge-${c.status === 'pending' ? 'warning' : c.status === 'approved' || c.status === 'repaired' ? 'success' : 'danger'}`}>
                    {c.status}
                  </span>
                </td>
                <td>
                  {c.status === 'pending' && (
                    <div className="flex gap-1">
                      <button onClick={() => updateStatus(c.id, 'approved')} className="btn-success btn-sm">Approve</button>
                      <button onClick={() => updateStatus(c.id, 'rejected')} className="btn-danger btn-sm">Reject</button>
                    </div>
                  )}
                  {c.status === 'approved' && (
                    <button onClick={() => updateStatus(c.id, 'repaired')} className="btn-success btn-sm">Repaired</button>
                  )}
                </td>
              </tr>
            ))}
            {claims.length === 0 && (
              <tr><td colSpan="7" className="text-center py-8 text-gray-400">No warranty claims</td></tr>
            )}
          </tbody>
        </table>
      </div>

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="New Warranty Claim">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Product *</label>
            <select value={form.product_id} onChange={(e) => setForm({ ...form, product_id: e.target.value })} className="select-field" required>
              <option value="">Select Product</option>
              {products.map(p => <option key={p.id} value={p.id}>{p.brand} {p.model} - {p.serial_number}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Customer</label>
            <select value={form.customer_id} onChange={(e) => setForm({ ...form, customer_id: e.target.value })} className="select-field">
              <option value="">Select Customer</option>
              {customers.map(c => <option key={c.id} value={c.id}>{c.name} - {c.phone}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Claim Date *</label>
            <input type="date" value={form.claim_date} onChange={(e) => setForm({ ...form, claim_date: e.target.value })} className="input-field" required />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Issue Description *</label>
            <textarea value={form.issue_description} onChange={(e) => setForm({ ...form, issue_description: e.target.value })} className="input-field" rows="3" required></textarea>
          </div>
          <button type="submit" className="btn-primary">Submit Claim</button>
        </form>
      </Modal>
    </div>
  );
}
