import React from 'react';
import { Ticket, ShoppingBag, ShieldCheck, ArrowRight } from 'lucide-react';

export default function LandingPage({ onSelectClient, onSelectAdmin }) {
  return (
    <div className="landing-root">
      <div className="landing-blob landing-blob-1" />
      <div className="landing-blob landing-blob-2" />

      <div className="landing-card">
        <div className="landing-logo">
          <Ticket size={38} strokeWidth={1.8} />
        </div>

        <h1 className="landing-title">Nexus Coupon<br />Marketplace</h1>
        <p className="landing-subtitle">Choose how you'd like to continue</p>

        <div className="landing-choices">
          <button id="btn-enter-client" className="choice-card choice-client" onClick={onSelectClient}>
            <div className="choice-icon-wrap choice-icon-client">
              <ShoppingBag size={28} />
            </div>
            <div className="choice-text">
              <span className="choice-label">Customer</span>
              <span className="choice-desc">Browse &amp; buy coupons</span>
            </div>
            <ArrowRight size={18} className="choice-arrow" />
          </button>

          <button id="btn-enter-admin" className="choice-card choice-admin" onClick={onSelectAdmin}>
            <div className="choice-icon-wrap choice-icon-admin">
              <ShieldCheck size={28} />
            </div>
            <div className="choice-text">
              <span className="choice-label">Admin</span>
              <span className="choice-desc">Manage products &amp; inventory</span>
            </div>
            <ArrowRight size={18} className="choice-arrow" />
          </button>
        </div>

        <p className="landing-footer">Digital coupon platform · Powered by Nexus</p>
      </div>
    </div>
  );
}
