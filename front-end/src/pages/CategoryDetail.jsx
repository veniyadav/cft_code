import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../api/api';
import ServiceForm from '../components/ServiceForm';
import { useAuth } from '../context/AuthContext';

export default function CategoryDetail() {
  const { user } = useAuth();
  const { id } = useParams();
  const [category, setCategory] = useState(null);
  const [services, setServices] = useState([]);
  const [showCreate, setShowCreate] = useState(false);
  const [editService, setEditService] = useState(null);
  const [loading, setLoading] = useState(false);

  async function load() {
    try {
      const catRes = await api.getCategories();
      const cats = catRes.data.categories || [];
      setCategory(cats.find(c => String(c.id) === String(id)));
      const svcRes = await api.getServices(id);
      setServices(svcRes.data.services || []);
    } catch (err) {
      console.error(err);
      alert('Failed to load category/services');
    }
  }

  useEffect(() => { load(); }, [id]);

  async function handleCreate(payload) {
    setLoading(true);
    try {
      await api.createService(id, payload);
      setShowCreate(false);
      await load();
    } catch (err) {
      alert(err?.response?.data?.error || 'Failed to create');
    } finally {
      setLoading(false);
    }
  }

  async function handleUpdate(serviceId, payload) {
    setLoading(true);
    try {
      await api.updateService(id, serviceId, payload);
      setEditService(null);
      await load();
    } catch (err) {
      alert(err?.response?.data?.error || 'Failed to update');
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(serviceId) {
    if (!confirm('Delete service?')) return;
    try {
      await api.deleteService(id, serviceId);
      await load();
    } catch (err) {
      alert(err?.response?.data?.error || 'Failed to delete');
    }
  }

  return (
    <div>
      <h3>Category: {category?.name || `#${id}`}</h3>

      {user?.role === 'admin' && (
        <div className="mb-3">
          <button className="btn btn-success me-2" onClick={() => setShowCreate(!showCreate)}>
            {showCreate ? 'Close' : 'Add Service'}
          </button>
        </div>
      )}

      {showCreate && user?.role === 'admin' && (
        <div className="card mb-3">
          <div className="card-body">
            <ServiceForm
              onSubmit={handleCreate}
              submitLabel={loading ? 'Saving...' : 'Create Service'}
            />
          </div>
        </div>
      )}

      <div className="list-group">
        {services.map(s => (
          <div key={s.id} className="list-group-item">
            <div className="d-flex justify-content-between">
              <div>
                <h5>{s.name} <small className="text-muted">({s.type})</small></h5>
                <div className="small">Created: {new Date(s.created_at).toLocaleString()}</div>

                <div className="mt-2">
                  <strong>Price Options</strong>
                  <ul className="mb-0">
                    {(s.priceOptions || []).map(po => (
                      <li key={po.id}>{po.duration} — ₹{po.price} ({po.type})</li>
                    ))}
                    {(!s.priceOptions || s.priceOptions.length === 0) && <li className="text-muted">No price options</li>}
                  </ul>
                </div>
              </div>

             
              {user?.role === 'admin' && (
                <div className="d-flex gap-2 align-items-start">
                  <button className="btn btn-sm btn-outline-primary" onClick={() => setEditService(s)}>Edit</button>
                  <button className="btn btn-sm btn-outline-danger" onClick={() => handleDelete(s.id)}>Delete</button>
                </div>
              )}
            </div>

            {editService && editService.id === s.id && user?.role === 'admin' && (
              <div className="mt-3">
                <div className="card p-3">
                  <ServiceForm
                    initial={{ name: s.name, type: s.type, priceOptions: s.priceOptions }}
                    onSubmit={(payload) => handleUpdate(s.id, payload)}
                    submitLabel={loading ? 'Saving...' : 'Update Service'}
                  />
                  <div className="text-end mt-2">
                    <button className="btn btn-sm btn-secondary" onClick={() => setEditService(null)}>Close</button>
                  </div>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
