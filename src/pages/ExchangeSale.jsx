import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export default function ExchangeSale() {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState('');
  const [exchange, setExchange] = useState({ product_name: '', brand: '', model: '', condition: 'good', exchange_value: 0 });

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    const [p, c] = await Promise.all([window.api.getProducts({ status: 'in_stock' }), window.api.getCustomers()]);
    setProducts(p);
    setCustomers(c);
  };

  const product = products.find(p => p.id == selectedProduct);
  const priceDifference = product ? product.sale_price - exchange.exchange_value : 0;

  const handleSale = async () => {
    if (!product) return alert('Select a product');
    if (!selectedCustomer) return alert('Select a customer');
    if (!exchange.product_name) return alert('Enter exchange product details');

    const ex = await window.api.addExchangeProduct({ ...exchange, customer_id: selectedCustomer });
    await window.api.addSale({
      customer_id: selectedCustomer, product_id: product.id, sale_type: 'exchange',
      sale_price: product.sale_price, total_amount: priceDifference,
      payment_received: priceDifference, exchange_product_id: null, exchange_value: exchange.exchange_value,
    });

    alert('Exchange sale completed!');
    navigate('/sales');
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold">Exchange Sale</h1>

      <div className="card space-y-4">
        <h3 className="font-semibold">New Product Selection</h3>
        <select value={selectedProduct} onChange={(e) => setSelectedProduct(e.target.value)} className="select-field">
          <option value="">Select New Product</option>
          {products.map(p => <option key={p.id} value={p.id}>{p.brand} {p.model} - Rs. {p.sale_price.toLocaleString()}</option>)}
        </select>
      </div>

      <div className="card space-y-4">
        <h3 className="font-semibold">Customer</h3>
        <select value={selectedCustomer} onChange={(e) => setSelectedCustomer(e.target.value)} className="select-field">
          <option value="">Select Customer</option>
          {customers.map(c => <option key={c.id} value={c.id}>{c.name} - {c.phone}</option>)}
        </select>
      </div>

      <div className="card space-y-4">
        <h3 className="font-semibold">Exchange Product Details</h3>
        <div className="grid grid-cols-2 gap-3">
          <input type="text" placeholder="Product Name *" value={exchange.product_name} onChange={(e) => setExchange({ ...exchange, product_name: e.target.value })} className="input-field" />
          <input type="text" placeholder="Brand" value={exchange.brand} onChange={(e) => setExchange({ ...exchange, brand: e.target.value })} className="input-field" />
          <input type="text" placeholder="Model" value={exchange.model} onChange={(e) => setExchange({ ...exchange, model: e.target.value })} className="input-field" />
          <select value={exchange.condition} onChange={(e) => setExchange({ ...exchange, condition: e.target.value })} className="select-field">
            <option value="excellent">Excellent</option>
            <option value="good">Good</option>
            <option value="fair">Fair</option>
            <option value="poor">Poor</option>
          </select>
          <input type="number" placeholder="Exchange Value (Rs.)" value={exchange.exchange_value} onChange={(e) => setExchange({ ...exchange, exchange_value: parseFloat(e.target.value) || 0 })} className="input-field" min="0" />
        </div>
      </div>

      {product && (
        <div className="card bg-blue-50 space-y-3">
          <h3 className="font-semibold">Summary</h3>
          <div className="flex justify-between"><span>New Product Price:</span><span className="font-bold">Rs. {product.sale_price.toLocaleString()}</span></div>
          <div className="flex justify-between"><span>Exchange Value:</span><span>Rs. {exchange.exchange_value.toLocaleString()}</span></div>
          <div className="border-t pt-2 flex justify-between text-lg font-bold"><span>Price Difference to Pay:</span><span className={priceDifference > 0 ? 'text-red-600' : 'text-green-600'}>Rs. {priceDifference.toLocaleString()}</span></div>
          <button onClick={handleSale} className="btn-primary w-full mt-4">Complete Exchange Sale</button>
        </div>
      )}
    </div>
  );
}
