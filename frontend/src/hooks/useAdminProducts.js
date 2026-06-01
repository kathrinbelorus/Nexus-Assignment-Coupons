import { useState, useEffect, useCallback } from 'react';
import { getAdminProducts, deleteProduct } from '../api/adminApi';

export function useAdminProducts(token, onUnauthorized) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading]   = useState(true);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getAdminProducts(token);
      setProducts(data);
    } catch (err) {
      if (err.message === 'UNAUTHORIZED') onUnauthorized();
      else setProducts([]);
    } finally {
      setLoading(false);
    }
  }, [token, onUnauthorized]);

  useEffect(() => { fetchProducts(); }, [fetchProducts]);

  async function handleDelete(id) {
    if (!window.confirm('Delete this product? This cannot be undone.')) return;
    try {
      await deleteProduct(token, id);
      fetchProducts();
    } catch (err) {
      if (err.message === 'UNAUTHORIZED') onUnauthorized();
      else alert('Delete failed. Please try again.');
    }
  }

  return { products, loading, fetchProducts, handleDelete };
}
