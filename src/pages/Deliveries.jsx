import React, { useState, useEffect } from 'react';
import Modal from '../components/common/Modal';

export default function Deliveries() {
  const [deliveries, setDeliveries] = useState([]);
  const [sales, setSales] = useState([]);
  const [users, setUsers] = useState([]);
  const [status, setStatus] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ sale_id: '', customer_id: '', delivery_date: '', time_slot: '', address: '', contact_number: '', special_instructions: '', assigned_to: '' });

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    const [d, s, u] = await Promise.all([
      window.api.getDeliveries({ status }),
      window.api.getSales({ sale_type: 'cash' }),
      window.api.getUsers()
    ]);
    setDeliveries(d);
    setSales(s);
    setUsers(u);
  };

  const handleAddDelivery = async (e) => {
    e.preventDefault();
    await window.api.addDelivery({
      ...form,
      sale_id: parseInt(form.sale_id),
      customer_id: parseInt(form.customer_id),
      assigned_to: form.assigned_to ? parseInt(form.assigned_to) : null,
    });
    setShowModal(false);
    setForm({ sale_id: '', customer_id: '', delivery_date: '', time_slot: '', address: '', contact_number: '', special_instructions: '', assigned_to: '' });
    loadData();
  };

  const handleStatusChange = async (id, newStatus) => {
    await window.api.updateDeliveryStatus(id, newStatus);
    loadData();
  };

  const statusColors = { pending: 'warning', dispatched: 'info', in_transit: 'info', delivered: 'success', failed: 'danger' };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Delivery Management</h1>
        <button onClick={() => setShowModal(true)} className="btn-primary">+ Schedule Delivery</button>
      </div>

      <div className="card">
        <div className="flex gap-3">
          {['', 'pending', 'dispatched', 'in_transit', 'delivered', 'failed'].map(s => (
            <button key={s} onClick={() => { setStatus(s); }} className={`px-3 py-1.5 rounded-full text-xs font-medium ${status === s ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
              {s || 'All'}
            </button>
          ))}
        </div>
      </div>

      <div className="card table-container">
        <table>
          <thead>
            <tr><th>Customer</th><th>Product</th><th>Date</th><th>Time</th><th>Address</th><th>Assigned To</th><th>Status</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {deliveries.map(d => (
              <tr key={d.id}>
                <td className="font-medium">{d.customer_name}</td>
                <td>{d.brand} {d.model}</td>
                <td>{d.delivery_date}</td>
                <td>{d.time_slot || 'Any'}</td>
                <td className="max-w-xs truncate">{d.address}</td>
                <td>{d.assigned_to_name || 'Unassigned'}</td>
                <td><span className={`badge-${statusColors[d.status]}`}>{d.status}</span></td>
                <td>
                  <div className="flex gap-1">
                    {d.status === 'pending' && <button onClick={() => handleStatusChange(d.id, 'dispatched')} className="btn-primary btn-sm">Dispatch</button>}
                    {d.status === 'dispatched' && <button onClick={() => handleStatusChange(d.id, 'in_transit')} className="btn-primary btn-sm">In Transit</button>}
                    {d.status === 'in_transit' && <button onClick={() => handleStatusChange(d.id, 'delivered')} className="btn-success btn-sm">Delivered</button>}
                  </div>
                </td>
              </tr>
            ))}
            {deliveries.length === 0 && <tr><td colSpan="8" className="text-center py-8 text-gray-400">No deliveries found</td></tr>}
          </tbody>
        </table>
      </div>

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Schedule Delivery">
        <form onSubmit={handleAddDelivery} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Sale *</label>
            <select value={form.sale_id} onChange={(e) => {
              const sale = sales.find(s => s.id == e.target.value);
              setForm({ ...form, sale_id: e.target.value, customer_id: sale?.customer_id || '', address: sale?.customer_address || '', contact_number: sale?.customer_phone || '' });
            }} className="select-field" required>
              <option value="">Select Sale</option>
              {sales.map(s => <option key={s.id} value={s.id}>{s.invoice_number} - {s.brand} {s.model}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Delivery Date *</label>
              <input type="date" value={form.delivery_date} onChange={(e) => setForm({ ...form, delivery_date: e.target.value })} className="input-field" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Time Slot</label>
              <select value={form.time_slot} onChange={(e) => setForm({ ...form, time_slot: e.target.value })} className="select-field">
                <option value="">Any Time</option>
                <option value="morning">Morning (9AM-12PM)</option>
                <option value="afternoon">Afternoon (12PM-4PM)</option>
                <option value="evening">Evening (4PM-8PM)</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Address *</label>
            <input type="text" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="input-field" required />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Contact Number *</label>
            <input type="text" value={form.contact_number} onChange={(e) => setForm({ ...form, contact_number: e.target.value })} className="input-field" required />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Assign To</label>
            <select value={form.assigned_to} onChange={(e) => setForm({ ...form, assigned_to: e.target.value })} className="select-field">
              <option value="">Select Delivery Person</option>
              {users.filter(u => u.role === 'delivery').map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Special Instructions</label>
            <textarea value={form.special_instructions} onChange={(e) => setForm({ ...form, special_instructions: e.target.value })} className="input-field" rows="2"></textarea>
          </div>
          <button type="submit" className="btn-primary w-full">Schedule Delivery</button>
        </form>
      </Modal>
    </div>
  );
}
