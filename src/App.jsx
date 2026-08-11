import React, { useState, useEffect } from 'react';
import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Layout from './components/layout/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Products from './pages/Products';
import AddProduct from './pages/AddProduct';
import SerialLookup from './pages/SerialLookup';
import Warranty from './pages/Warranty';
import Customers from './pages/Customers';
import AddCustomer from './pages/AddCustomer';
import Sales from './pages/Sales';
import POSSale from './pages/POSSale';
import QistSale from './pages/QistSale';
import ExchangeSale from './pages/ExchangeSale';
import QistPlans from './pages/QistPlans';
import QistDetail from './pages/QistDetail';
import QistCollection from './pages/QistCollection';
import Deliveries from './pages/Deliveries';
import SalesReports from './pages/SalesReports';
import InventoryReport from './pages/InventoryReport';
import QistReports from './pages/QistReports';
import WarrantyReports from './pages/WarrantyReports';
import Users from './pages/Users';
import Settings from './pages/Settings';

function PrivateRoute({ children }) {
  const { user } = useAuth();
  return user ? children : <Navigate to="/login" />;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/" element={<PrivateRoute><Layout /></PrivateRoute>}>
        <Route index element={<Dashboard />} />
        <Route path="products" element={<Products />} />
        <Route path="products/add" element={<AddProduct />} />
        <Route path="products/edit/:id" element={<AddProduct />} />
        <Route path="serial-lookup" element={<SerialLookup />} />
        <Route path="warranty" element={<Warranty />} />
        <Route path="customers" element={<Customers />} />
        <Route path="customers/add" element={<AddCustomer />} />
        <Route path="sales" element={<Sales />} />
        <Route path="pos-sale" element={<POSSale />} />
        <Route path="qist-sale" element={<QistSale />} />
        <Route path="exchange-sale" element={<ExchangeSale />} />
        <Route path="qist-plans" element={<QistPlans />} />
        <Route path="qist-plans/:id" element={<QistDetail />} />
        <Route path="qist-collection" element={<QistCollection />} />
        <Route path="deliveries" element={<Deliveries />} />
        <Route path="reports/sales" element={<SalesReports />} />
        <Route path="reports/inventory" element={<InventoryReport />} />
        <Route path="reports/qist" element={<QistReports />} />
        <Route path="reports/warranty" element={<WarrantyReports />} />
        <Route path="users" element={<Users />} />
        <Route path="settings" element={<Settings />} />
      </Route>
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <AppRoutes />
      </Router>
    </AuthProvider>
  );
}
