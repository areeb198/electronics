import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export default function QistSale() {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState('');
  const [newCustomer, setNewCustomer] = useState({ name: '', phone: '', cnic: '', address: '' });
  const [showNewCustomer, setShowNewCustomer] = useState(false);
  const [downPayment, setDownPayment] = useState(0);
  const [numInstallments, setNumInstallments] = useState(6);
  const [interestRate, setInterestRate] = useState(0);
  const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    const [p, c] = await Promise.all([window.api.getProducts({ status: 'in_stock' }), window.api.getCustomers()]);
    setProducts(p);
    setCustomers(c);
  };

  const product = products.find(p => p.id == selectedProduct);
  const totalQist = product ? (product.sale_price - downPayment) + ((product.sale_price - downPayment) * interestRate / 100) : 0;
  const installmentAmount = numInstallments > 0 ? totalQist / numInstallments : 0;

  const handleSale = async () => {
    if (!product || !selectedProduct) return alert('Select a product');
    let customerId = selectedCustomer;
    if (showNewCustomer) {
      if (!newCustomer.name || !newCustomer.phone) return alert('Enter customer details');
      const c = await window.api.addCustomer(newCustomer);
      customerId = c.id;
    }
    if (!customerId) return alert('Select or add a customer');
    if (downPayment >= product.sale_price) return alert('Down payment equals or exceeds price - use cash sale');

    const sale = await window.api.addSale({
      customer_id: customerId, product_id: product.id, sale_type: 'qist',
      sale_price: product.sale_price, total_amount: product.sale_price,
      payment_received: downPayment,
    });

    await window.api.addQistPlan({
      sale_id: sale.id, customer_id: customerId, product_id: product.id,
      total_price: product.sale_price, down_payment: downPayment,
      num_installments: numInstallments, installment_amount: installmentAmount,
      interest_rate: interestRate, total_qist_amount: totalQist,
      duration_months: numInstallments, start_date: startDate,
    });

    alert('Qist sale completed!');
    navigate('/qist-plans');
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold">Qist (Installment) Sale</h1>

      <div className="card space-y-4">
        <h3 className="font-semibold">Product Selection</h3>
        <select value={selectedProduct} onChange={(e) => setSelectedProduct(e.target.value)} className="select-field">
          <option value="">Select Product</option>
          {products.map(p => <option key={p.id} value={p.id}>{p.brand} {p.model} - {p.serial_number} (Rs. {p.sale_price.toLocaleString()})</option>)}
        </select>
      </div>

      <div className="card space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold">Customer</h3>
          <button onClick={() => setShowNewCustomer(!showNewCustomer)} className="text-primary-600 text-sm">{showNewCustomer ? 'Select Existing' : '+ New Customer'}</button>
        </div>
        {showNewCustomer ? (
          <div className="grid grid-cols-2 gap-3">
            <input type="text" placeholder="Name *" value={newCustomer.name} onChange={(e) => setNewCustomer({ ...newCustomer, name: e.target.value })} className="input-field" />
            <input type="text" placeholder="Phone *" value={newCustomer.phone} onChange={(e) => setNewCustomer({ ...newCustomer, phone: e.target.value })} className="input-field" />
            <input type="text" placeholder="CNIC" value={newCustomer.cnic} onChange={(e) => setNewCustomer({ ...newCustomer, cnic: e.target.value })} className="input-field" />
            <input type="text" placeholder="Address" value={newCustomer.address} onChange={(e) => setNewCustomer({ ...newCustomer, address: e.target.value })} className="input-field" />
          </div>
        ) : (
          <select value={selectedCustomer} onChange={(e) => setSelectedCustomer(e.target.value)} className="select-field">
            <option value="">Select Customer</option>
            {customers.map(c => <option key={c.id} value={c.id}>{c.name} - {c.phone}</option>)}
          </select>
        )}
      </div>

      <div className="card space-y-4">
        <h3 className="font-semibold">Installment Plan</h3>
        <div className="grid grid-cols-2 gap-4">
          <div><label className="block text-sm text-gray-600 mb-1">Down Payment (Rs.)</label><input type="number" value={downPayment} onChange={(e) => setDownPayment(parseFloat(e.target.value) || 0)} className="input-field" min="0" /></div>
          <div><label className="block text-sm text-gray-600 mb-1">Number of Installments</label><input type="number" value={numInstallments} onChange={(e) => setNumInstallments(parseInt(e.target.value) || 1)} className="input-field" min="1" max="60" /></div>
          <div><label className="block text-sm text-gray-600 mb-1">Interest Rate (%)</label><input type="number" value={interestRate} onChange={(e) => setInterestRate(parseFloat(e.target.value) || 0)} className="input-field" min="0" /></div>
          <div><label className="block text-sm text-gray-600 mb-1">Start Date</label><input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="input-field" /></div>
        </div>
      </div>

      {product && (
        <div className="card bg-blue-50 space-y-3">
          <h3 className="font-semibold">Summary</h3>
          <div className="flex justify-between"><span>Product Price:</span><span className="font-bold">Rs. {product.sale_price.toLocaleString()}</span></div>
          <div className="flex justify-between"><span>Down Payment:</span><span>Rs. {downPayment.toLocaleString()}</span></div>
          <div className="flex justify-between"><span>Remaining:</span><span>Rs. {(product.sale_price - downPayment).toLocaleString()}</span></div>
          <div className="flex justify-between"><span>Interest ({interestRate}%):</span><span>Rs. {((product.sale_price - downPayment) * interestRate / 100).toLocaleString()}</span></div>
          <div className="border-t pt-2 flex justify-between text-lg font-bold"><span>Total Qist Amount:</span><span>Rs. {totalQist.toLocaleString()}</span></div>
          <div className="flex justify-between text-primary-700"><span>Monthly Installment:</span><span className="font-bold">Rs. {installmentAmount.toLocaleString()} x {numInstallments} months</span></div>
          <button onClick={handleSale} className="btn-primary w-full mt-4">Create Qist Sale</button>
        </div>
      )}
    </div>
  );
}
