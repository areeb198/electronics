import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

export default function QistPlans() {
  const [plans, setPlans] = useState([]);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');

  useEffect(() => { loadPlans(); }, []);

  const loadPlans = async () => {
    const data = await window.api.getQistPlans({ search, status });
    setPlans(data);
  };

  const handleSearch = (e) => { e.preventDefault(); loadPlans(); };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Qist Plans</h1>

      <div className="card">
        <form onSubmit={handleSearch} className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} className="input-field" placeholder="Search customer, serial..." />
          <select value={status} onChange={(e) => setStatus(e.target.value)} className="select-field">
            <option value="">All Status</option>
            <option value="active">Active</option>
            <option value="completed">Completed</option>
            <option value="defaulted">Defaulted</option>
            <option value="cancelled">Cancelled</option>
          </select>
          <button type="submit" className="btn-primary">Search</button>
        </form>
      </div>

      <div className="card table-container">
        <table>
          <thead>
            <tr><th>Customer</th><th>Product</th><th>Serial #</th><th>Total</th><th>Down Payment</th><th>Installments</th><th>Monthly</th><th>Status</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {plans.map(p => (
              <tr key={p.id}>
                <td className="font-medium">{p.customer_name}</td>
                <td>{p.brand} {p.model}</td>
                <td className="font-mono text-xs">{p.serial_number}</td>
                <td>Rs. {p.total_qist_amount.toLocaleString()}</td>
                <td>Rs. {p.down_payment.toLocaleString()}</td>
                <td>{p.num_installments}</td>
                <td>Rs. {p.installment_amount.toLocaleString()}</td>
                <td><span className={`badge-${p.status === 'active' ? 'success' : p.status === 'completed' ? 'info' : 'danger'}`}>{p.status}</span></td>
                <td><Link to={`/qist-plans/${p.id}`} className="btn-outline btn-sm">View</Link></td>
              </tr>
            ))}
            {plans.length === 0 && <tr><td colSpan="9" className="text-center py-8 text-gray-400">No qist plans found</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
