import React, { useState, useEffect } from 'react';
import { PlusCircle } from 'lucide-react';
import { createProduct, updateProduct } from '../api/adminApi';

// Helper: compute minimum_sell_price preview
function computeMinPrice(cost, margin) {
  const c = parseFloat(cost);
  const m = parseFloat(margin);
  if (isNaN(c) || isNaN(m) || c < 0 || m < 0) return null;
  return (c * (1 + m / 100)).toFixed(2);
}

const EMPTY_FORM = {
  name: '', description: '', image_url: '',
  cost_price: '', margin_percentage: '',
  value_type: 'STRING', value: '',
};

export default function AdminProductForm({ token, productToEdit, onSaved, onCancel }) {
  const [form, setForm]       = useState(EMPTY_FORM);
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState('');
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (productToEdit) {
      setForm({
        name:              productToEdit.name              || '',
        description:       productToEdit.description       || '',
        image_url:         productToEdit.image_url         || '',
        cost_price:        productToEdit.cost_price        || '',
        margin_percentage: productToEdit.margin_percentage || '',
        value_type:        productToEdit.value_type        || 'STRING',
        value:             productToEdit.value             || '',
      });
    } else {
      setForm(EMPTY_FORM);
    }
    setError('');
    setSuccess(false);
  }, [productToEdit]);

  const minPrice = computeMinPrice(form.cost_price, form.margin_percentage);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setError('');
    setSuccess(false);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const payload = {
        ...form,
        cost_price:        Number(form.cost_price),
        margin_percentage: Number(form.margin_percentage),
      };
      if (productToEdit) {
        await updateProduct(token, productToEdit.id, payload);
      } else {
        await createProduct(token, payload);
        setForm(EMPTY_FORM);
      }
      setSuccess(true);
      onSaved();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="form-container" style={{ maxWidth: '100%', marginBottom: '2rem' }}>
      <h3 className="form-title">
        <PlusCircle size={20} style={{ color: 'var(--primary)' }} />
        {productToEdit ? 'Update Existing Coupon' : 'Create New Coupon'}
      </h3>

      {error   && <div className="login-error">{error}</div>}
      {success && (
        <div style={{ background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.3)', borderRadius: '0.5rem', padding: '0.75rem 1rem', color: 'var(--secondary)', fontSize: '0.85rem', marginBottom: '1rem' }}>
          ✅ Coupon {productToEdit ? 'updated' : 'created'} successfully!
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="grid-cols-2">
          <div className="form-group">
            <label className="form-label">Product Name</label>
            <input type="text" name="name" className="form-input" placeholder="e.g. Amazon Gift Card $100" value={form.name} onChange={handleChange} required />
          </div>
          <div className="form-group">
            <label className="form-label">Image URL</label>
            <input type="url" name="image_url" className="form-input" placeholder="https://..." value={form.image_url} onChange={handleChange} required />
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Description</label>
          <input type="text" name="description" className="form-input" placeholder="Short product description" value={form.description} onChange={handleChange} required />
        </div>

        <div className="grid-cols-2">
          <div className="form-group">
            <label className="form-label">Cost Price ($)</label>
            <input type="number" name="cost_price" className="form-input" placeholder="e.g. 80" min="0" step="0.01" value={form.cost_price} onChange={handleChange} required />
          </div>
          <div className="form-group">
            <label className="form-label">Margin (%)</label>
            <input type="number" name="margin_percentage" className="form-input" placeholder="e.g. 25" min="0" step="0.01" value={form.margin_percentage} onChange={handleChange} required />
          </div>
        </div>

        {minPrice && (
          <div className="price-preview">
            📊 Computed Minimum Sell Price: <strong>${minPrice}</strong>
          </div>
        )}

        <div className="grid-cols-2" style={{ marginTop: '1rem' }}>
          <div className="form-group">
            <label className="form-label">Value Type</label>
            <select name="value_type" className="form-input" value={form.value_type} onChange={handleChange}>
              <option value="STRING">STRING (promo code)</option>
              <option value="IMAGE">IMAGE (URL)</option>
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">
              {form.value_type === 'IMAGE' ? 'Image URL (coupon)' : 'Coupon Code / Value'}
            </label>
            <input type="text" name="value" className="form-input" placeholder={form.value_type === 'IMAGE' ? 'https://...' : 'XXXX-XXXX-XXXX'} value={form.value} onChange={handleChange} required />
          </div>
        </div>

        <div style={{ marginTop: '1.5rem', display: 'flex', gap: '1rem' }}>
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Saving…' : productToEdit ? 'Update Coupon' : 'Create Coupon'}
          </button>
          {productToEdit ? (
            <button type="button" className="btn btn-secondary" onClick={onCancel}>Cancel Edit</button>
          ) : (
            <button type="button" className="btn btn-secondary" onClick={() => setForm(EMPTY_FORM)}>Reset</button>
          )}
        </div>
      </form>
    </div>
  );
}
