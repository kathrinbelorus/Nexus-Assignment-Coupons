import React from 'react';
import { CheckCircle } from 'lucide-react';

export default function PurchaseModal({ result, onClose }) {
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-title" style={{ color: 'var(--secondary)' }}>
          <CheckCircle size={22} /> Purchase Successful!
        </div>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '0.5rem' }}>
          Your coupon value is ready. Copy it before closing.
        </p>
        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
          Price paid: <strong style={{ color: 'var(--text-primary)' }}>${result.final_price}</strong>
        </div>
        <div className="purchase-value-box">
          <div className="purchase-value-label">
            {result.value_type === 'IMAGE' ? 'Coupon Image' : 'Coupon Code'}
          </div>
          {result.value_type === 'IMAGE' ? (
            <img src={result.value} alt="Coupon" className="purchase-value-image" />
          ) : (
            <div className="purchase-value-code">{result.value}</div>
          )}
        </div>
        <button className="btn btn-secondary modal-close-btn" onClick={onClose}>
          Close
        </button>
      </div>
    </div>
  );
}
