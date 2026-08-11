import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const menuItems = [
  { path: '/', label: 'Dashboard' },
  { heading: 'Inventory' },
  { path: '/products', label: 'Products' },
  { path: '/products/add', label: 'Add Product' },
  { path: '/serial-lookup', label: 'Serial Lookup' },
  { path: '/warranty', label: 'Warranty Mgmt' },
  { heading: 'Sales' },
  { path: '/pos-sale', label: 'POS Sale' },
  { path: '/qist-sale', label: 'Qist Sale' },
  { path: '/exchange-sale', label: 'Exchange Sale' },
  { path: '/sales', label: 'Sales History' },
  { heading: 'Qist (Installments)' },
  { path: '/qist-plans', label: 'Qist Plans' },
  { path: '/qist-collection', label: 'Qist Collection' },
  { heading: 'Operations' },
  { path: '/customers', label: 'Customers' },
  { path: '/deliveries', label: 'Deliveries' },
  { heading: 'Reports' },
  { path: '/reports/sales', label: 'Sales Reports' },
  { path: '/reports/inventory', label: 'Inventory Report' },
  { path: '/reports/qist', label: 'Qist Reports' },
  { path: '/reports/warranty', label: 'Warranty Reports' },
  { heading: 'System' },
  { path: '/users', label: 'Users' },
  { path: '/settings', label: 'Settings' },
];

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <aside className={`${collapsed ? 'w-16' : 'w-60'} bg-[#0f172a] text-white h-screen flex flex-col transition-all duration-300 select-none`}>
      <div className="p-4 border-b border-slate-700 flex items-center justify-between">
        {!collapsed && (
          <div>
            <h1 className="font-bold text-base text-white tracking-wide">ELECTRONICS STORE</h1>
            <p className="text-[10px] text-slate-400 tracking-widest uppercase">Management System</p>
          </div>
        )}
        <button onClick={() => setCollapsed(!collapsed)} className="text-slate-400 hover:text-white p-1 rounded">
          {collapsed ? '>' : '<'}
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto py-3">
        {menuItems.map((item, i) => {
          if (item.heading) {
            return !collapsed ? (
              <div key={i} className="px-4 pt-4 pb-1 text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                {item.heading}
              </div>
            ) : <div key={i} className="my-3 border-t border-slate-700 mx-3"></div>;
          }
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center px-4 py-2.5 text-[13px] transition-all ${
                  isActive
                    ? 'bg-blue-600 text-white font-medium border-r-2 border-white'
                    : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                }`
              }
              title={collapsed ? item.label : undefined}
            >
              {!collapsed && <span>{item.label}</span>}
              {collapsed && <span className="w-full text-center text-xs">{item.label.charAt(0)}</span>}
            </NavLink>
          );
        })}
      </nav>

      <div className="p-4 border-t border-slate-700">
        {!collapsed ? (
          <div>
            <div className="text-sm font-medium text-white">{user?.name}</div>
            <div className="text-[11px] text-slate-400 capitalize">{user?.role}</div>
            <button onClick={handleLogout} className="mt-2 text-xs text-red-400 hover:text-red-300 underline">
              Logout
            </button>
          </div>
        ) : (
          <button onClick={handleLogout} className="text-red-400 hover:text-red-300 text-sm w-full text-center" title="Logout">
            X
          </button>
        )}
      </div>
    </aside>
  );
}
