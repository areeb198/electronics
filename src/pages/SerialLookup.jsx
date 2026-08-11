import React, { useState } from 'react';

export default function SerialLookup() {
  const [serial, setSerial] = useState('');
  const [product, setProduct] = useState(null);
  const [error, setError] = useState('');

  const handleSearch = async (e) => {
    e.preventDefault();
    setError('');
    setProduct(null);
    if (!serial.trim()) return;
    const result = await window.api.getProductBySerial(serial.trim());
    if (result) {
      setProduct(result);
    } else {
      setError('Product not found with this serial number');
    }
  };

  const getWarrantyStatus = () => {
    if (!product || product.status !== 'sold') return null;
    const endDate = new Date(product.warranty_end_date);
    const today = new Date();
    if (endDate < today) return { label: 'EXPIRED', color: 'text-red-600 bg-red-50', days: 0 };
    const daysLeft = Math.ceil((endDate - today) / (1000 * 60 * 60 * 24));
    return { label: 'ACTIVE', color: 'text-green-600 bg-green-50', days: daysLeft };
  };

  const warranty = getWarrantyStatus();

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold">Serial Number Lookup</h1>

      <form onSubmit={handleSearch} className="card flex gap-3">
        <input
          type="text" value={serial} onChange={(e) => setSerial(e.target.value)}
          className="input-field flex-1 font-mono text-lg" placeholder="Enter serial number..."
          autoFocus
        />
        <button type="submit" className="btn-primary px-8">Search</button>
      </form>

      {error && <div className="card bg-red-50 text-red-600">{error}</div>}

      {product && (
        <div className="card space-y-4">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-xl font-bold">{product.brand} {product.model}</h2>
              <p className="text-gray-500">{product.category} • {product.color}</p>
            </div>
            <span className={`badge-${product.status === 'in_stock' ? 'success' : product.status === 'sold' ? 'info' : 'warning'}`}>
              {product.status}
            </span>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 bg-gray-50 p-4 rounded-lg">
            <div>
              <p className="text-xs text-gray-500">Serial Number</p>
              <p className="font-mono font-semibold">{product.serial_number}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500">Purchase Price</p>
              <p className="font-semibold">Rs. {product.purchase_price?.toLocaleString()}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500">Sale Price</p>
              <p className="font-semibold">Rs. {product.sale_price?.toLocaleString()}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500">Supplier</p>
              <p className="font-semibold">{product.supplier_name || 'N/A'}</p>
            </div>
          </div>

          <div className="border-t pt-4">
            <h3 className="font-medium mb-3">Warranty Information</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <p className="text-xs text-gray-500">Warranty Period</p>
                <p className="font-semibold">{product.warranty_months} months</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Start Date</p>
                <p className="font-semibold">{product.warranty_start_date || 'N/A'}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">End Date</p>
                <p className="font-semibold">{product.warranty_end_date || 'N/A'}</p>
              </div>
              {warranty && (
                <div>
                  <p className="text-xs text-gray-500">Status</p>
                  <p className={`font-bold text-lg ${warranty.color} inline-block px-3 py-1 rounded-full`}>
                    {warranty.label}
                    {warranty.days > 0 && ` (${warranty.days} days left)`}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
