import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export default function POSSale() {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [cart, setCart] = useState([]);
  const [search, setSearch] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState('');
  const [discount, setDiscount] = useState(0);
  const [tax, setTax] = useState(0);
  const [paymentReceived, setPaymentReceived] = useState(0);

  useEffect(() => { loadProducts(); loadCustomers(); }, []);

  const loadProducts = async () => {
    const data = await window.api.getProducts({ status: 'in_stock', search });
    setProducts(data);
  };

  const loadCustomers = async () => {
    const data = await window.api.getCustomers();
    setCustomers(data);
  };

  const addToCart = (product) => {
    if (cart.find(c => c.id === product.id)) return;
    setCart([...cart, { ...product, qty: 1 }]);
  };

  const removeFromCart = (id) => setCart(cart.filter(c => c.id !== id));

  const subtotal = cart.reduce((sum, item) => sum + item.sale_price, 0);
  const total = subtotal - discount + tax;

  const handleSale = async () => {
    if (cart.length === 0) return alert('Cart is empty');
    if (paymentReceived < total) return alert('Payment amount is less than total');
    for (const item of cart) {
      await window.api.addSale({
        customer_id: selectedCustomer || null,
        product_id: item.id,
        sale_type: 'cash',
        sale_price: item.sale_price,
        discount: discount / cart.length,
        tax: tax / cart.length,
        total_amount: item.sale_price - (discount / cart.length) + (tax / cart.length),
        payment_received: paymentReceived / cart.length,
      });
    }
    alert('Sale completed!');
    navigate('/sales');
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">POS - Cash Sale</h1>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <div className="card">
            <div className="flex gap-3 mb-4">
              <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') loadProducts(); }} className="input-field flex-1" placeholder="Search products..." />
              <button onClick={loadProducts} className="btn-primary">Search</button>
            </div>
            <div className="max-h-64 overflow-y-auto">
              <table className="w-full text-sm">
                <thead><tr className="border-b"><th className="text-left py-2">Product</th><th className="text-left py-2">Serial</th><th className="text-right py-2">Price</th><th className="py-2"></th></tr></thead>
                <tbody>
                  {products.map(p => (
                    <tr key={p.id} className="border-b hover:bg-gray-50">
                      <td className="py-2">{p.brand} {p.model} ({p.color})</td>
                      <td className="py-2 font-mono text-xs">{p.serial_number}</td>
                      <td className="py-2 text-right">Rs. {p.sale_price.toLocaleString()}</td>
                      <td className="py-2 text-right"><button onClick={() => addToCart(p)} className="btn-success btn-sm">Add</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
        <div className="space-y-4">
          <div className="card">
            <h3 className="font-semibold mb-3">Customer</h3>
            <select value={selectedCustomer} onChange={(e) => setSelectedCustomer(e.target.value)} className="select-field">
              <option value="">Walk-in Customer</option>
              {customers.map(c => <option key={c.id} value={c.id}>{c.name} - {c.phone}</option>)}
            </select>
          </div>
          <div className="card">
            <h3 className="font-semibold mb-3">Cart</h3>
            {cart.length === 0 ? <p className="text-gray-400 text-sm">Empty cart</p> : (
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {cart.map(item => (
                  <div key={item.id} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                    <div><p className="text-sm font-medium">{item.brand} {item.model}</p><p className="text-xs text-gray-500">Rs. {item.sale_price.toLocaleString()}</p></div>
                    <button onClick={() => removeFromCart(item.id)} className="text-red-500 text-sm">X</button>
                  </div>
                ))}
              </div>
            )}
          </div>
          <div className="card space-y-3">
            <div className="flex justify-between text-sm"><span>Subtotal</span><span>Rs. {subtotal.toLocaleString()}</span></div>
            <div className="flex items-center justify-between text-sm">
              <span>Discount</span>
              <input type="text" inputMode="numeric" value={discount || ''} onChange={(e) => { const v = e.target.value.replace(/[^0-9]/g, ''); setDiscount(v ? parseInt(v) : 0); }} className="input-field w-32 text-right" placeholder="0" />
            </div>
            <div className="flex items-center justify-between text-sm">
              <span>Tax</span>
              <input type="text" inputMode="numeric" value={tax || ''} onChange={(e) => { const v = e.target.value.replace(/[^0-9]/g, ''); setTax(v ? parseInt(v) : 0); }} className="input-field w-32 text-right" placeholder="0" />
            </div>
            <div className="border-t pt-2 flex justify-between font-bold"><span>Total</span><span>Rs. {total.toLocaleString()}</span></div>
            <div>
              <label className="text-sm font-medium text-slate-600 block mb-1">Received Amount</label>
              <input
                type="text"
                inputMode="numeric"
                value={paymentReceived || ''}
                onChange={(e) => {
                  const val = e.target.value.replace(/[^0-9]/g, '');
                  setPaymentReceived(val ? parseInt(val) : 0);
                }}
                className="input-field text-lg font-semibold"
                placeholder="Enter amount"
                autoFocus
              />
            </div>
            {paymentReceived > total && <div className="text-green-600 text-sm font-medium bg-green-50 p-2 rounded">Change: Rs. {(paymentReceived - total).toLocaleString()}</div>}
            <button onClick={handleSale} className="btn-success w-full py-3 text-base" disabled={cart.length === 0 || paymentReceived < total}>Complete Sale</button>
          </div>
        </div>
      </div>
    </div>
  );
}
