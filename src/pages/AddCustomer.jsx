import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';

export default function AddCustomer() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const editId = searchParams.get('edit');
  const [form, setForm] = useState({ name: '', cnic: '', phone: '', address: '', city: '', notes: '' });

  useEffect(() => {
    if (editId) loadCustomer();
  }, [editId]);

  const loadCustomer = async () => {
    const customer = await window.api.getCustomerById(editId);
    if (customer) setForm(customer);
  };

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (editId) {
      await window.api.updateCustomer(editId, form);
    } else {
      await window.api.addCustomer(form);
    }
    navigate('/customers');
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold">{editId ? 'Edit Customer' : 'Add New Customer'}</h1>

      <form onSubmit={handleSubmit} className="card space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Name *</label>
            <input type="text" name="name" value={form.name} onChange={handleChange} className="input-field" required />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Phone *</label>
            <input type="text" name="phone" value={form.phone} onChange={handleChange} className="input-field" required placeholder="03XX-XXXXXXX" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">CNIC</label>
            <input type="text" name="cnic" value={form.cnic} onChange={handleChange} className="input-field" placeholder="XXXXX-XXXXXXX-X" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">City</label>
            <input type="text" name="city" value={form.city} onChange={handleChange} className="input-field" />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
          <textarea name="address" value={form.address} onChange={handleChange} className="input-field" rows="2"></textarea>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
          <textarea name="notes" value={form.notes} onChange={handleChange} className="input-field" rows="2"></textarea>
        </div>
        <div className="flex gap-2 pt-2">
          <button type="submit" className="btn-primary">{editId ? 'Update' : 'Add'} Customer</button>
          <button type="button" onClick={() => navigate('/customers')} className="btn-outline">Cancel</button>
        </div>
      </form>
    </div>
  );
}
