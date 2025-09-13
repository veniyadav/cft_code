import React, { useState } from 'react';

export default function ServiceForm({ initial = null, onSubmit, submitLabel = 'Save' }) {
  const [name, setName] = useState(initial?.name || '');
  const [type, setType] = useState(initial?.type || 'Normal');
  const [priceOptions, setPriceOptions] = useState(initial?.priceOptions ? initial.priceOptions.map(po => ({ ...po })) : []);

  function addOption() {
    setPriceOptions([...priceOptions, { duration: '', price: '', type: 'Hourly' }]);
  }
  function updateOption(idx, field, value) {
    const arr = [...priceOptions];
    arr[idx][field] = value;
    setPriceOptions(arr);
  }
  function removeOption(idx) {
    const arr = [...priceOptions];
    arr.splice(idx, 1);
    setPriceOptions(arr);
  }

  function submit(e) {
    e.preventDefault();
    const payload = { name, type, priceOptions };
    onSubmit(payload);
  }

  return (
    <form onSubmit={submit}>
      <div className="mb-2">
        <label className="form-label">Service Name</label>
        <input className="form-control" value={name} onChange={e => setName(e.target.value)} />
      </div>
      <div className="mb-2">
        <label className="form-label">Type</label>
        <select value={type} onChange={e => setType(e.target.value)} className="form-select">
          <option value="Normal">Normal</option>
          <option value="VIP">VIP</option>
        </select>
      </div>

      <div>
        <label className="form-label">Price Options</label>
        {priceOptions.map((p, i) => (
          <div key={i} className="card p-2 mb-2">
            <div className="row g-2 align-items-end">
              <div className="col-md-4">
                <label className="form-label small">Duration</label>
                <input className="form-control form-control-sm" value={p.duration} onChange={e => updateOption(i, 'duration', e.target.value)} />
              </div>
              <div className="col-md-3">
                <label className="form-label small">Price</label>
                <input type="number" step="0.01" className="form-control form-control-sm" value={p.price} onChange={e => updateOption(i, 'price', e.target.value)} />
              </div>
              <div className="col-md-3">
                <label className="form-label small">Type</label>
                <select className="form-select form-select-sm" value={p.type} onChange={e => updateOption(i, 'type', e.target.value)}>
                  <option value="Hourly">Hourly</option>
                  <option value="Weekly">Weekly</option>
                  <option value="Monthly">Monthly</option>
                </select>
              </div>
              <div className="col-md-2 text-end">
                <button type="button" className="btn btn-sm btn-danger" onClick={() => removeOption(i)}>Remove</button>
              </div>
            </div>
          </div>
        ))}

        <div className="mb-3">
          <button type="button" className="btn btn-sm btn-outline-primary" onClick={addOption}>Add price option</button>
        </div>
      </div>

      <div>
        <button className="btn btn-primary">{submitLabel}</button>
      </div>
    </form>
  );
}
