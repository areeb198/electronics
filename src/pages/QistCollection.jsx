import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Modal from '../components/common/Modal';

export default function QistCollection() {
  const [overdue, setOverdue] = useState([]);
  const [showCollectModal, setShowCollectModal] = useState(null);
  const [collectForm, setCollectForm] = useState({ amount_paid: 0, payment_mode: 'cash', penalty: 0 });

  useEffect(() => { loadOverdue(); }, []);

  const loadOverdue = async () => {
    const data = await window.api.getOverdueQistPayments();
    setOverdue(data);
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
    loadOverdue();
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Qist Collection - Overdue Payments</h1>

      <div className="card table-container">
        <table>
          <thead>
            <tr><th>Customer</th><th>Phone</th><th>Product</th><th>Installment #</th><th>Amount</th><th>Due Date</th><th>Days Overdue</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {overdue.map(p => {
              const daysOverdue = Math.floor((new Date() - new Date(p.due_date)) / (1000 * 60 * 60 * 24));
              return (
                <tr key={p.id}>
                  <td className="font-medium">{p.customer_name}</td>
                  <td>{p.customer_phone}</td>
                  <td>{p.brand} {p.model}</td>
                  <td className="text-center font-bold">#{p.installment_number}</td>
                  <td className="font-semibold">Rs. {(p.amount - p.amount_paid).toLocaleString()}</td>
                  <td>{p.due_date}</td>
                  <td><span className="badge-danger">{daysOverdue} days</span></td>
                  <td>
                    <div className="flex gap-1">
                      <button onClick={() => { setCollectForm({ amount_paid: p.amount - p.amount_paid, payment_mode: 'cash', penalty: 0 }); setShowCollectModal(p); }} className="btn-success btn-sm">Collect</button>
                      <Link to={`/qist-plans/${p.qist_plan_id}`} className="btn-outline btn-sm">View</Link>
                    </div>
                  </td>
                </tr>
              );
            })}
            {overdue.length === 0 && <tr><td colSpan="8" className="text-center py-8 text-gray-400">No overdue payments</td></tr>}
          </tbody>
        </table>
      </div>

      <Modal isOpen={!!showCollectModal} onClose={() => setShowCollectModal(null)} title="Collect Overdue Payment" size="sm">
        <div className="space-y-4">
          <p className="text-sm text-gray-600">Customer: {showCollectModal?.customer_name} | Installment #{showCollectModal?.installment_number}</p>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Amount (Rs.)</label>
            <input type="number" value={collectForm.amount_paid} onChange={(e) => setCollectForm({ ...collectForm, amount_paid: parseFloat(e.target.value) || 0 })} className="input-field" />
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
