// ─── Customer API ─────────────────────────────────────────────────────────────

export async function getCustomerProducts() {
  const res = await fetch('/api/customer/products');
  if (!res.ok) throw new Error('Failed to load products');
  return res.json();
}

export async function purchaseProduct(id) {
  const res = await fetch(`/api/customer/products/${id}/purchase`, { method: 'POST' });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Purchase failed');
  return data;
}
