import React, { useEffect, useState } from 'react';
import api from '../api/api';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Categories() {
  const { user } = useAuth();
  const [cats, setCats] = useState([]);
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [editingName, setEditingName] = useState('');

  async function load() {
    try {
      const res = await api.getCategories();
      setCats(res.data.categories || []);
    } catch (err) {
      console.error(err);
      alert('Failed to load categories');
    }
  }

  useEffect(() => { load(); }, []);

  async function handleCreate(e) {
    e.preventDefault();
    if (!name) return;
    setLoading(true);
    try {
      await api.createCategory({ name });
      setName('');
      await load();
    } catch (err) {
      alert(err?.response?.data?.error || 'Failed to create');
    } finally {
      setLoading(false);
    }
  }

  async function handleUpdate(id) {
    if (!editingName) return;
    try {
      await api.updateCategory(id, { name: editingName });
      setEditingId(null);
      setEditingName('');
      await load();
    } catch (err) {
      alert(err?.response?.data?.error || 'Failed to update');
    }
  }

  async function handleDelete(id) {
    if (!confirm('Delete category? Only empty categories can be deleted.')) return;
    try {
      await api.deleteCategory(id);
      await load();
    } catch (err) {
      alert(err?.response?.data?.error || 'Failed to delete');
    }
  }

  return (
    <div>
      <h3>Categories</h3>
      {user?.role === 'admin' && (
        <div className="card mb-3">
          <div className="card-body">
            <form className="row g-2" onSubmit={handleCreate}>
              <div className="col">
                <input
                  className="form-control"
                  placeholder="Category name"
                  value={name}
                  onChange={e => setName(e.target.value)}
                />
              </div>
              <div className="col-auto">
                <button
                  className="btn btn-success"
                  type="submit"
                  disabled={loading}
                >
                  {loading ? 'Adding...' : 'Add'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="list-group">
        {cats.map(c => (
          <div
            key={c.id}
            className="list-group-item d-flex justify-content-between align-items-center"
          >
            <div>
              <Link to={`/category/${c.id}`}><strong>{c.name}</strong></Link>
              <div className="text-muted small">Services: {c.serviceCount || 0}</div>
            </div>

            {user?.role === 'admin' && (
              <div className="d-flex gap-2">
                {editingId === c.id ? (
                  <>
                    <input
                      value={editingName}
                      onChange={e => setEditingName(e.target.value)}
                      className="form-control form-control-sm"
                    />
                    <button className="btn btn-sm btn-primary" onClick={() => handleUpdate(c.id)}>Save</button>
                    <button className="btn btn-sm btn-secondary" onClick={() => { setEditingId(null); setEditingName(''); }}>Cancel</button>
                  </>
                ) : (
                  <>
                    <button className="btn btn-sm btn-outline-secondary" onClick={() => { setEditingId(c.id); setEditingName(c.name); }}>Edit</button>
                    <button className="btn btn-sm btn-outline-danger" onClick={() => handleDelete(c.id)}>Delete</button>
                  </>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
