import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

export default function Customers() {
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState('');

  useEffect(() => { loadCustomers(); }, []);

  const loadCustomers = async () => {
    const data = await window.api.getCustomers({ search });
    setCustomers(data);
  };

  const handleSearch = (e) => { e.preventDefault(); loadCustomers(); };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Customers</h1>
        <Link to="/customers/add" className="btn-primary">+ Add Customer</Link>
      </div>

      <div className="card">
        <form onSubmit={handleSearch} className="flex gap-3">
          <input
            type="text" value={search} onChange={(e) => setSearch(e.target.value)}
            className="input-field flex-1" placeholder="Search by name, phone, CNIC..."
          />
          <button type="submit" className="btn-primary">Search</button>
        </form>
      </div>

      <div className="card table-container">
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Phone</th>
              <th>CNIC</th>
              <th>City</th>
              <th>Address</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {customers.map(c => (
              <tr key={c.id}>
                <td className="font-medium">{c.name}</td>
                <td>{c.phone}</td>
                <td className="font-mono text-xs">{c.cnic || 'N/A'}</td>
                <td>{c.city || 'N/A'}</td>
                <td className="max-w-xs truncate">{c.address || 'N/A'}</td>
                <td>
                  <Link to={`/customers/add?edit=${c.id}`} className="btn-outline btn-sm">Edit</Link>
                </td>
              </tr>
            ))}
            {customers.length === 0 && (
              <tr><td colSpan="6" className="text-center py-8 text-gray-400">No customers found</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
