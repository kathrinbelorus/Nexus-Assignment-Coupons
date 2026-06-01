import React, { useState } from 'react';
import { ShieldCheck, LogOut, PlusCircle, RefreshCw, Tag, Trash2 } from 'lucide-react';
import { useAdminProducts } from '../hooks/useAdminProducts';
import AdminProductForm from './AdminProductForm';

export default function AdminView({ token, onLogout }) {
  const [showForm, setShowForm]         = useState(false);
  const [productToEdit, setProductToEdit] = useState(null);

  const { products, loading, fetchProducts, handleDelete } = useAdminProducts(token, onLogout);

  function handleEditClick(product) {
    setProductToEdit(product);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleCancelEdit() {
    setProductToEdit(null);
    setShowForm(false);
  }

  return (
    <div className="app-container">
      <header className="brand-header">
        <div className="brand-title">
          <span className="brand-logo">🛡️</span>
          <div>
            <h1>Admin Panel</h1>
            <p style={{ fontSize: '0.85rem', marginTop: '0.15rem' }}>Manage all coupon products</p>
          </div>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button onClick={() => { setShowForm(!showForm); setProductToEdit(null); }} className="btn btn-primary">
            <PlusCircle size={16} /><span>{showForm ? 'Hide Form' : 'Add Coupon'}</span>
          </button>
          <button onClick={fetchProducts} className="btn btn-secondary">
            <RefreshCw size={16} />
          </button>
          <button id="btn-admin-logout" onClick={onLogout} className="btn btn-secondary" style={{ color: '#EF4444' }}>
            <LogOut size={16} /><span>Logout</span>
          </button>
        </div>
      </header>

      <main>
        {showForm && (
          <AdminProductForm
            token={token}
            productToEdit={productToEdit}
            onSaved={fetchProducts}
            onCancel={handleCancelEdit}
          />
        )}

        {loading ? (
          <div className="loader-container"><div className="spinner" /><p>Loading products…</p></div>
        ) : products.length === 0 ? (
          <div className="glass-card" style={{ textAlign: 'center', padding: '3rem' }}>
            <Tag size={36} style={{ color: 'var(--text-muted)', marginBottom: '1rem' }} />
            <h4 style={{ marginBottom: '0.5rem' }}>No products yet</h4>
            <p>Click "Add Coupon" to create the first product.</p>
          </div>
        ) : (
          <div className="admin-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Name</th><th>Cost ($)</th><th>Margin (%)</th><th>Min. Sell ($)</th>
                  <th>Value Type</th><th>Value</th><th>Status</th><th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p.id}>
                    <td>
                      <div style={{ fontWeight: 600 }}>{p.name}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{p.description}</div>
                    </td>
                    <td>${p.cost_price}</td>
                    <td>{p.margin_percentage}%</td>
                    <td style={{ color: 'var(--secondary)', fontWeight: 700 }}>${p.minimum_sell_price}</td>
                    <td><code style={{ fontSize: '0.8rem', color: '#A5B4FC' }}>{p.value_type}</code></td>
                    <td>
                      <code style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', maxWidth: 140, overflow: 'hidden', textOverflow: 'ellipsis', display: 'block', whiteSpace: 'nowrap' }}>
                        {p.value}
                      </code>
                    </td>
                    <td>
                      {p.is_sold ? (
                        <div>
                          <span className="badge-sold">Sold</span>
                          {p.sold_channel && (
                            <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                              {p.sold_channel === 'RESELLER' ? '💼 Reseller' : '🛒 Customer'}
                              <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>${p.sold_price}</div>
                            </div>
                          )}
                        </div>
                      ) : (
                        <span className="badge-available">Available</span>
                      )}
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <button className="btn btn-secondary" onClick={() => handleEditClick(p)} style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem' }}>
                          Edit
                        </button>
                        <button className="btn-danger" onClick={() => handleDelete(p.id)}>
                          <Trash2 size={13} style={{ display: 'inline', marginRight: 4 }} />Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  );
}
