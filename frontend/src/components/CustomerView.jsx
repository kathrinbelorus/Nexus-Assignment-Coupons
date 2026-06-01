import React from 'react';
import { ShoppingBag, LogOut, RefreshCw, Tag, AlertCircle } from 'lucide-react';
import { useCustomerProducts } from '../hooks/useCustomerProducts';
import PurchaseModal from './PurchaseModal';

export default function CustomerView({ onExit }) {
  const {
    products,
    loading,
    error,
    purchasingId,
    purchaseResult,
    fetchProducts,
    handlePurchase,
    clearPurchaseResult,
  } = useCustomerProducts();

  return (
    <div className="app-container">
      {purchaseResult && (
        <PurchaseModal result={purchaseResult} onClose={clearPurchaseResult} />
      )}

      <header className="brand-header">
        <div className="brand-title">
          <span className="brand-logo">🎫</span>
          <div>
            <h1>Nexus Coupon Marketplace</h1>
            <p style={{ fontSize: '0.85rem', marginTop: '0.15rem' }}>Digital coupon platform</p>
          </div>
        </div>
        <button id="btn-customer-exit" className="btn btn-secondary" onClick={onExit}>
          <LogOut size={15} /> Exit
        </button>
      </header>

      <main>
        {loading ? (
          <div className="loader-container"><div className="spinner" /><p>Loading available coupons…</p></div>
        ) : error ? (
          <div className="glass-card" style={{ borderLeft: '4px solid #EF4444', display: 'flex', gap: '1rem', alignItems: 'center' }}>
            <AlertCircle size={24} style={{ color: '#EF4444' }} />
            <div>
              <h4 style={{ color: '#EF4444' }}>Could not load products</h4>
              <p style={{ fontSize: '0.85rem' }}>{error}</p>
            </div>
          </div>
        ) : (
          <>
            <div className="workspace-title-box">
              <div>
                <h2 style={{ fontSize: '1.4rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Tag style={{ color: 'var(--primary)' }} /> Available Coupons
                </h2>
                <p style={{ fontSize: '0.85rem', marginTop: '0.2rem' }}>
                  {products.length} coupon{products.length !== 1 ? 's' : ''} available for purchase
                </p>
              </div>
              <button onClick={fetchProducts} className="btn btn-secondary">
                <RefreshCw size={16} /><span>Refresh</span>
              </button>
            </div>

            {products.length === 0 ? (
              <div className="glass-card" style={{ textAlign: 'center', padding: '3.5rem' }}>
                <ShoppingBag size={40} style={{ color: 'var(--text-muted)', marginBottom: '1rem' }} />
                <h4 style={{ marginBottom: '0.5rem' }}>No coupons available</h4>
                <p>All coupons have been sold out. Check back later!</p>
              </div>
            ) : (
              <div className="coupon-grid">
                {products.map((product) => (
                  <div key={product.id} className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    <img
                      src={product.image_url}
                      alt={product.name}
                      className="product-image"
                      onError={(e) => { e.target.style.display = 'none'; }}
                    />
                    <span className="coupon-category">{product.type}</span>
                    <h3 className="coupon-title" style={{ fontSize: '1rem' }}>{product.name}</h3>
                    <p className="coupon-description">{product.description}</p>
                    <div style={{ marginTop: 'auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--secondary)', fontFamily: 'var(--font-header)' }}>
                        ${product.price}
                      </span>
                      <button
                        className="btn btn-primary"
                        disabled={purchasingId === product.id}
                        onClick={() => handlePurchase(product.id)}
                        style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }}
                      >
                        {purchasingId === product.id ? 'Buying…' : 'Buy Now'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
