import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import Modal from '../components/common/Modal';

export default function QistDetail() {
  const { id } = useParams();
  const [plan, setPlan] = useState(null);
  const [payments, setPayments] = useState([]);
  const [showCollectModal, setShowCollectModal] = useState(null);
  const [collectForm, setCollectForm] = useState({ amount_paid: 0, payment_mode: 'cash', penalty: 0 });

  useEffect(() => { loadPlan(); }, [id]);

  const loadPlan = async () => {
    const p = await window.api.getQistPlanById(id);
    const pay = await window.api.getQistPayments(id);
    setPlan(p);
    setPayments(pay);
  };

  const handleCollect = async () => {
    await window.api.collectQistPayment({
      payment_id: showCollectModal.id,
      amount_paid: collectForm.amount_paid || showCollectModal.amount,
      paid_date: new Date().toISOString().split('T')[0],
      penalty: collectForm.penalty,
      payment_mode: collectForm.payment_mode,
    });
    setShowCollectModal(null);
    setCollectForm({ amount_paid: 0, payment_mode: 'cash', penalty: 0 });
    loadPlan();
  };

  if (!plan) return <div className="text-center py-8">Loading...</div>;

  const totalPaid = payments.filter(p => p.status === 'paid').reduce((s, p) => s + p.amount_paid, 0);
  const totalPending = payments.filter(p => p.status !== 'paid').reduce((s, p) => s + p.amount, 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link to="/qist-plans" className="text-primary-600">Back</Link>
        <h1 className="text-2xl font-bold">Qist Plan Details</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card space-y-3">
          <h3 className="font-semibold text-lg">Customer Info</h3>
          <div className="grid grid-cols-2 gap-2 text-sm">
            <div><span className="text-gray-500">Name:</span> <span className="font-medium">{plan.customer_name}</span></div>
            <div><span className="text-gray-500">Phone:</span> {plan.customer_phone}</div>
            <div><span className="text-gray-500">CNIC:</span> {plan.cnic || 'N/A'}</div>
            <div><span className="text-gray-500">Address:</span> {plan.customer_address || 'N/A'}</div>
          </div>
        </div>

        <div className="card space-y-3">
          <h3 className="font-semibold text-lg">Product Info</h3>
          <div className="grid grid-cols-2 gap-2 text-sm">
            <div><span className="text-gray-500">Product:</span> <span className="font-medium">{plan.brand} {plan.model}</span></div>
            <div><span className="text-gray-500">Serial:</span> <span className="font-mono">{plan.serial_number}</span></div>
            <div><span className="text-gray-500">Category:</span> {plan.category}</div>
            <div><span className="text-gray-500">Invoice:</span> {plan.invoice_number}</div>
          </div>
        </div>
      </div>

      <div className="card">
        <h3 className="font-semibold text-lg mb-4">Payment Summary</h3>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <div className="bg-blue-50 p-3 rounded-lg"><p className="text-xs text-blue-600">Total Qist</p><p className="font-bold">Rs. {plan.total_qist_amount.toLocaleString()}</p></div>
          <div className="bg-green-50 p-3 rounded-lg"><p className="text-xs text-green-600">Down Payment</p><p className="font-bold">Rs. {plan.down_payment.toLocaleString()}</p></div>
          <div className="bg-green-50 p-3 rounded-lg"><p className="text-xs text-green-600">Total Paid</p><p className="font-bold">Rs. {totalPaid.toLocaleString()}</p></div>
          <div className="bg-yellow-50 p-3 rounded-lg"><p className="text-xs text-yellow-600">Pending</p><p className="font-bold">Rs. {totalPending.toLocaleString()}</p></div>
          <div className={`p-3 rounded-lg ${plan.status === 'active' ? 'bg-blue-50' : plan.status === 'completed' ? 'bg-green-50' : 'bg-red-50'}`}>
            <p className="text-xs text-gray-600">Status</p>
            <p className="font-bold capitalize">{plan.status}</p>
          </div>
        </div>
      </div>

      <div className="card table-container">
        <h3 className="font-semibold text-lg mb-4">Installment Schedule</h3>
        <table>
          <thead>
            <tr><th>#</th><th>Amount</th><th>Due Date</th><th>Paid Date</th><th>Paid</th><th>Penalty</th><th>Status</th><th>Action</th></tr>
          </thead>
          <tbody>
            {payments.map(p => (
              <tr key={p.id}>
                <td className="font-bold">{p.installment_number}</td>
                <td>Rs. {p.amount.toLocaleString()}</td>
                <td>{p.due_date}</td>
                <td>{p.paid_date || '-'}</td>
                <td>Rs. {p.amount_paid.toLocaleString()}</td>
                <td className="text-red-600">{p.penalty > 0 ? `Rs. ${p.penalty}` : '-'}</td>
                <td><span className={`badge-${p.status === 'paid' ? 'success' : p.status === 'overdue' ? 'danger' : 'warning'}`}>{p.status}</span></td>
                <td>
                  {p.status !== 'paid' && (
                    <button onClick={() => { setCollectForm({ ...collectForm, amount_paid: p.amount }); setShowCollectModal(p); }} className="btn-success btn-sm">Collect</button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal isOpen={!!showCollectModal} onClose={() => setShowCollectModal(null)} title="Collect Payment" size="sm">
        <div className="space-y-4">
          <p className="text-sm text-gray-600">Installment #{showCollectModal?.installment_number} - Due: Rs. {showCollectModal?.amount.toLocaleString()}</p>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Amount (Rs.)</label>
            <input type="number" value={collectForm.amount_paid} onChange={(e) => setCollectForm({ ...collectForm, amount_paid: parseFloat(e.target.value) || 0 })} className="input-field" min="0" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Payment Mode</label>
            <select value={collectForm.payment_mode} onChange={(e) => setCollectForm({ ...collectForm, payment_mode: e.target.value })} className="select-field">
              <option value="cash">Cash</option>
              <option value="bank">Bank Transfer</option>
              <option value="online">Online</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Penalty (Rs.)</label>
            <input type="number" value={collectForm.penalty} onChange={(e) => setCollectForm({ ...collectForm, penalty: parseFloat(e.target.value) || 0 })} className="input-field" min="0" />
          </div>
          <button onClick={handleCollect} className="btn-success w-full">Confirm Collection</button>
        </div>
      </Modal>
    </div>
  );
}
