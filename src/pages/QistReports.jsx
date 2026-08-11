import React, { useState, useEffect } from 'react';

export default function QistReports() {
  const [dashboard, setDashboard] = useState(null);
  const [plans, setPlans] = useState([]);
  const [overdue, setOverdue] = useState([]);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    const [d, p, o] = await Promise.all([
      window.api.getQistDashboard(),
      window.api.getQistPlans(),
      window.api.getOverdueQistPayments()
    ]);
    setDashboard(d);
    setPlans(p);
    setOverdue(o);
  };

  if (!dashboard) return <div className="text-center py-8">Loading...</div>;

  const completedPlans = plans.filter(p => p.status === 'completed');
  const activePlans = plans.filter(p => p.status === 'active');
  const defaultedPlans = plans.filter(p => p.status === 'defaulted');

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Qist Reports</h1>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="card bg-blue-50 text-center">
          <p className="text-sm text-blue-600">Active Plans</p>
          <p className="text-3xl font-bold text-blue-700">{dashboard.activePlans}</p>
        </div>
        <div className="card bg-green-50 text-center">
          <p className="text-sm text-green-600">Total Collected</p>
          <p className="text-3xl font-bold text-green-700">Rs. {dashboard.totalCollected.toLocaleString()}</p>
        </div>
        <div className="card bg-yellow-50 text-center">
          <p className="text-sm text-yellow-600">Pending Amount</p>
          <p className="text-3xl font-bold text-yellow-700">Rs. {dashboard.totalPending.toLocaleString()}</p>
        </div>
        <div className="card bg-red-50 text-center">
          <p className="text-sm text-red-600">Overdue Payments</p>
          <p className="text-3xl font-bold text-red-700">{dashboard.overdueCount}</p>
        </div>
      </div>

      <div className="flex gap-2">
        {['overview', 'overdue', 'completed'].map(tab => (
          <button key={tab} onClick={() => setActiveTab(tab)} className={`px-4 py-2 rounded-lg text-sm font-medium ${activeTab === tab ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-600'}`}>
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>

      {activeTab === 'overview' && (
        <div className="card table-container">
          <h3 className="font-semibold mb-4">All Qist Plans</h3>
          <table>
            <thead><tr><th>Customer</th><th>Product</th><th>Total</th><th>Paid</th><th>Monthly</th><th>Status</th></tr></thead>
            <tbody>
              {plans.map(p => (
                <tr key={p.id}>
                  <td>{p.customer_name}</td>
                  <td>{p.brand} {p.model}</td>
                  <td>Rs. {p.total_qist_amount.toLocaleString()}</td>
                  <td>Rs. {p.down_payment.toLocaleString()}</td>
                  <td>Rs. {p.installment_amount.toLocaleString()}</td>
                  <td><span className={`badge-${p.status === 'active' ? 'success' : p.status === 'completed' ? 'info' : 'danger'}`}>{p.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'overdue' && (
        <div className="card table-container">
          <h3 className="font-semibold mb-4">Overdue Payments</h3>
          <table>
            <thead><tr><th>Customer</th><th>Product</th><th>Installment</th><th>Amount</th><th>Due Date</th></tr></thead>
            <tbody>
              {overdue.map(p => (
                <tr key={p.id}>
                  <td>{p.customer_name}</td>
                  <td>{p.brand} {p.model}</td>
                  <td>#{p.installment_number}</td>
                  <td className="font-semibold text-red-600">Rs. {(p.amount - p.amount_paid).toLocaleString()}</td>
                  <td>{p.due_date}</td>
                </tr>
              ))}
              {overdue.length === 0 && <tr><td colSpan="5" className="text-center py-8 text-gray-400">No overdue payments</td></tr>}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'completed' && (
        <div className="card table-container">
          <h3 className="font-semibold mb-4">Completed Plans</h3>
          <table>
            <thead><tr><th>Customer</th><th>Product</th><th>Total</th><th>Installments</th></tr></thead>
            <tbody>
              {completedPlans.map(p => (
                <tr key={p.id}>
                  <td>{p.customer_name}</td>
                  <td>{p.brand} {p.model}</td>
                  <td>Rs. {p.total_qist_amount.toLocaleString()}</td>
                  <td>{p.num_installments}</td>
                </tr>
              ))}
              {completedPlans.length === 0 && <tr><td colSpan="4" className="text-center py-8 text-gray-400">No completed plans</td></tr>}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
