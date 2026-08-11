import React, { useState, useEffect } from 'react';
import Modal from '../components/common/Modal';

export default function Users() {
  const [users, setUsers] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ name: '', role: 'salesman', username: '', password: '' });

  useEffect(() => { loadUsers(); }, []);

  const loadUsers = async () => {
    const data = await window.api.getUsers();
    setUsers(data);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await window.api.addUser(form);
      setShowModal(false);
      setForm({ name: '', role: 'salesman', username: '', password: '' });
      loadUsers();
    } catch (err) {
      alert('Username already exists');
    }
  };

  const roleLabels = { owner: 'Shop Owner (Malik)', salesman: 'Salesman', delivery: 'Delivery Boy', accountant: 'Accountant' };
  const roleColors = { owner: 'badge-danger', salesman: 'badge-info', delivery: 'badge-success', accountant: 'badge-warning' };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Users</h1>
        <button onClick={() => setShowModal(true)} className="btn-primary">+ Add User</button>
      </div>

      <div className="card table-container">
        <table>
          <thead><tr><th>Name</th><th>Username</th><th>Role</th><th>Status</th><th>Created</th></tr></thead>
          <tbody>
            {users.map(u => (
              <tr key={u.id}>
                <td className="font-medium">{u.name}</td>
                <td className="font-mono">{u.username}</td>
                <td><span className={roleColors[u.role]}>{roleLabels[u.role]}</span></td>
                <td><span className={u.active ? 'badge-success' : 'badge-danger'}>{u.active ? 'Active' : 'Inactive'}</span></td>
                <td>{new Date(u.created_at).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Add User" size="sm">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Name *</label>
            <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input-field" required />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Role *</label>
            <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className="select-field">
              <option value="owner">Shop Owner (Malik)</option>
              <option value="salesman">Salesman</option>
              <option value="delivery">Delivery Boy</option>
              <option value="accountant">Accountant</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Username *</label>
            <input type="text" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} className="input-field" required />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Password *</label>
            <input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="input-field" required />
          </div>
          <button type="submit" className="btn-primary w-full">Add User</button>
        </form>
      </Modal>
    </div>
  );
}
