import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

export default function AddProduct() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = !!id;
  const [suppliers, setSuppliers] = useState([]);
  const [form, setForm] = useState({
    brand: '', category: '', model: '', color: '',
    serial_number: '', purchase_price: '', sale_price: '',
    warranty_months: 12, warranty_start_date: '', warranty_end_date: '',
    supplier_id: ''
  });

  useEffect(() => {
    loadSuppliers();
    if (isEdit) loadProduct();
  }, []);

  const loadSuppliers = async () => {
    const data = await window.api.getSuppliers();
    setSuppliers(data);
  };

  const loadProduct = async () => {
    const product = await window.api.getProductById(id);
    if (product) setForm({ ...product, supplier_id: product.supplier_id || '' });
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const calculateWarrantyEnd = (startDate, months) => {
    if (!startDate || !months) return '';
    const d = new Date(startDate);
    d.setMonth(d.getMonth() + parseInt(months));
    return d.toISOString().split('T')[0];
  };

  const handleWarrantyChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => {
      const updated = { ...prev, [name]: value };
      if (name === 'warranty_months' || name === 'warranty_start_date') {
        updated.warranty_end_date = calculateWarrantyEnd(
          name === 'warranty_start_date' ? value : prev.warranty_start_date,
          name === 'warranty_months' ? value : prev.warranty_months
        );
      }
      return updated;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const data = {
      ...form,
      purchase_price: parseFloat(form.purchase_price),
      sale_price: parseFloat(form.sale_price),
      warranty_months: parseInt(form.warranty_months),
      supplier_id: form.supplier_id || null
    };
    if (isEdit) {
      await window.api.updateProduct(id, data);
    } else {
      await window.api.addProduct(data);
    }
    navigate('/products');
  };

  const categories = ['Refrigerator', 'Washing Machine', 'Air Conditioner', 'LED TV', 'Microwave', 'Water Dispenser', 'Heater', 'Fan', 'Iron'];

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold">{isEdit ? 'Edit Product' : 'Add New Product'}</h1>

      <form onSubmit={handleSubmit} className="card space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Brand *</label>
            <select name="brand" value={form.brand} onChange={handleChange} className="select-field" required>
              <option value="">Select Brand</option>
              {['Samsung', 'LG', 'Orient', 'Dawlance', 'Gree', 'Pele', 'TCL', 'Haier', 'Kenwood', 'Homage', 'Super General'].map(b => (
                <option key={b} value={b}>{b}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Category *</label>
            <select name="category" value={form.category} onChange={handleChange} className="select-field" required>
              <option value="">Select Category</option>
              {categories.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Model *</label>
            <input type="text" name="model" value={form.model} onChange={handleChange} className="input-field" required />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Color</label>
            <input type="text" name="color" value={form.color} onChange={handleChange} className="input-field" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Serial Number *</label>
            <input type="text" name="serial_number" value={form.serial_number} onChange={handleChange} className="input-field font-mono" required placeholder="Unique serial number" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Supplier</label>
            <select name="supplier_id" value={form.supplier_id} onChange={handleChange} className="select-field">
              <option value="">Select Supplier</option>
              {suppliers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Purchase Price (Rs.) *</label>
            <input type="number" name="purchase_price" value={form.purchase_price} onChange={handleChange} className="input-field" required min="0" step="0.01" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Sale Price (Rs.) *</label>
            <input type="number" name="sale_price" value={form.sale_price} onChange={handleChange} className="input-field" required min="0" step="0.01" />
          </div>
        </div>

        <div className="border-t pt-4">
          <h3 className="font-medium text-gray-800 mb-3">Warranty Details</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Warranty (Months)</label>
              <input type="number" name="warranty_months" value={form.warranty_months} onChange={handleWarrantyChange} className="input-field" min="0" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
              <input type="date" name="warranty_start_date" value={form.warranty_start_date} onChange={handleWarrantyChange} className="input-field" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">End Date</label>
              <input type="date" name="warranty_end_date" value={form.warranty_end_date} className="input-field bg-gray-50" readOnly />
            </div>
          </div>
        </div>

        <div className="flex gap-2 pt-4">
          <button type="submit" className="btn-primary">{isEdit ? 'Update Product' : 'Add Product'}</button>
          <button type="button" onClick={() => navigate('/products')} className="btn-outline">Cancel</button>
        </div>
      </form>
    </div>
  );
}
