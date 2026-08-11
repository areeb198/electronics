import React, { useState, useEffect } from 'react';

export default function Settings() {
  const [settings, setSettings] = useState({ shop_name: '', shop_address: '', shop_phone: '', tax_rate: '0', late_penalty_percent: '2', currency: 'PKR' });

  useEffect(() => { loadSettings(); }, []);

  const loadSettings = async () => {
    const data = await window.api.getSettings();
    setSettings(data);
  };

  const handleChange = (key, value) => setSettings({ ...settings, [key]: value });

  const handleSave = async () => {
    for (const [key, value] of Object.entries(settings)) {
      await window.api.updateSetting(key, value);
    }
    alert('Settings saved!');
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold">Settings</h1>

      <div className="card space-y-4">
        <h3 className="font-semibold text-lg">Shop Information</h3>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Shop Name</label>
          <input type="text" value={settings.shop_name || ''} onChange={(e) => handleChange('shop_name', e.target.value)} className="input-field" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Shop Address</label>
          <textarea value={settings.shop_address || ''} onChange={(e) => handleChange('shop_address', e.target.value)} className="input-field" rows="2"></textarea>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Shop Phone</label>
          <input type="text" value={settings.shop_phone || ''} onChange={(e) => handleChange('shop_phone', e.target.value)} className="input-field" />
        </div>
      </div>

      <div className="card space-y-4">
        <h3 className="font-semibold text-lg">Financial Settings</h3>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Tax Rate (%)</label>
            <input type="number" value={settings.tax_rate || '0'} onChange={(e) => handleChange('tax_rate', e.target.value)} className="input-field" min="0" step="0.01" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Late Penalty (%)</label>
            <input type="number" value={settings.late_penalty_percent || '2'} onChange={(e) => handleChange('late_penalty_percent', e.target.value)} className="input-field" min="0" step="0.01" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Currency</label>
            <select value={settings.currency || 'PKR'} onChange={(e) => handleChange('currency', e.target.value)} className="select-field">
              <option value="PKR">PKR (Pakistani Rupee)</option>
              <option value="USD">USD (US Dollar)</option>
            </select>
          </div>
        </div>
      </div>

      <button onClick={handleSave} className="btn-primary">Save Settings</button>
    </div>
  );
}
