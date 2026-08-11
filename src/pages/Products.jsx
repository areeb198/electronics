import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Modal from '../components/common/Modal';

export default function Products() {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState('');
  const [brand, setBrand] = useState('');
  const [category, setCategory] = useState('');
  const [status, setStatus] = useState('');
  const [brands, setBrands] = useState([]);
  const [deleteModal, setDeleteModal] = useState(null);

  useEffect(() => { loadProducts(); loadBrands(); }, []);

  const loadProducts = async () => {
    const data = await window.api.getProducts({ search, brand, category, status });
    setProducts(data);
  };

  const loadBrands = async () => {
    const data = await window.api.getBrands();
    setBrands(data);
  };

  const handleSearch = (e) => { e.preventDefault(); loadProducts(); };

  const handleDelete = async (id) => {
    await window.api.deleteProduct(id);
    setDeleteModal(null);
    loadProducts();
  };

  const categories = ['Refrigerator', 'Washing Machine', 'Air Conditioner', 'LED TV', 'Microwave', 'Water Dispenser', 'Heater', 'Fan', 'Iron'];

  const getWarrantyStatus = (product) => {
    if (product.status !== 'sold') return null;
    const endDate = new Date(product.warranty_end_date);
    const today = new Date();
    if (endDate < today) return { label: 'Expired', class: 'badge-danger' };
    return { label: 'Active', class: 'badge-success' };
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Products</h1>
        <Link to="/products/add" className="btn-primary">+ Add Product</Link>
      </div>

      <div className="card">
        <form onSubmit={handleSearch} className="grid grid-cols-1 md:grid-cols-5 gap-3">
          <input
            type="text" placeholder="Search serial, model, brand..."
            value={search} onChange={(e) => setSearch(e.target.value)}
            className="input-field"
          />
          <select value={brand} onChange={(e) => setBrand(e.target.value)} className="select-field">
            <option value="">All Brands</option>
            {brands.map(b => <option key={b} value={b}>{b}</option>)}
          </select>
          <select value={category} onChange={(e) => setCategory(e.target.value)} className="select-field">
            <option value="">All Categories</option>
            {categories.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          <select value={status} onChange={(e) => setStatus(e.target.value)} className="select-field">
            <option value="">All Status</option>
            <option value="in_stock">In Stock</option>
            <option value="sold">Sold</option>
            <option value="exchanged">Exchanged</option>
            <option value="returned">Returned</option>
          </select>
          <button type="submit" className="btn-primary">Search</button>
        </form>
      </div>

      <div className="card table-container">
        <table>
          <thead>
            <tr>
              <th>Serial #</th>
              <th>Brand</th>
              <th>Category</th>
              <th>Model</th>
              <th>Color</th>
              <th>Purchase</th>
              <th>Sale Price</th>
              <th>Warranty</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {products.map(p => {
              const w = getWarrantyStatus(p);
              return (
                <tr key={p.id}>
                  <td className="font-mono text-xs">{p.serial_number}</td>
                  <td className="font-medium">{p.brand}</td>
                  <td>{p.category}</td>
                  <td>{p.model}</td>
                  <td>{p.color}</td>
                  <td>Rs. {p.purchase_price.toLocaleString()}</td>
                  <td>Rs. {p.sale_price.toLocaleString()}</td>
                  <td>{p.warranty_months} mo</td>
                  <td>
                    <span className={`badge-${p.status === 'in_stock' ? 'success' : p.status === 'sold' ? 'info' : 'warning'}`}>
                      {p.status}
                    </span>
                    {w && <span className={`ml-1 ${w.class}`}>{w.label}</span>}
                  </td>
                  <td>
                    <div className="flex gap-1">
                      <Link to={`/products/edit/${p.id}`} className="btn-outline btn-sm">Edit</Link>
                      <button onClick={() => setDeleteModal(p)} className="btn-danger btn-sm">Del</button>
                    </div>
                  </td>
                </tr>
              );
            })}
            {products.length === 0 && (
              <tr><td colSpan="10" className="text-center py-8 text-gray-400">No products found</td></tr>
            )}
          </tbody>
        </table>
      </div>

      <Modal isOpen={!!deleteModal} onClose={() => setDeleteModal(null)} title="Delete Product" size="sm">
        <p>Are you sure you want to delete <strong>{deleteModal?.brand} {deleteModal?.model}</strong> (SN: {deleteModal?.serial_number})?</p>
        <div className="flex gap-2 mt-4 justify-end">
          <button onClick={() => setDeleteModal(null)} className="btn-outline">Cancel</button>
          <button onClick={() => handleDelete(deleteModal?.id)} className="btn-danger">Delete</button>
        </div>
      </Modal>
    </div>
  );
}
