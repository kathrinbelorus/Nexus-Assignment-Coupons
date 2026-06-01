import { useState, useEffect, useCallback } from 'react';
import { getCustomerProducts, purchaseProduct } from '../api/customerApi';

export function useCustomerProducts() {
  const [products, setProducts]         = useState([]);
  const [loading, setLoading]           = useState(true);
  const [error, setError]               = useState(null);
  const [purchasingId, setPurchasingId] = useState(null);
  const [purchaseResult, setPurchaseResult] = useState(null);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getCustomerProducts();
      setProducts(data);
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchProducts(); }, [fetchProducts]);

  async function handlePurchase(id) {
    setPurchasingId(id);
    try {
      const data = await purchaseProduct(id);
      setPurchaseResult(data);
      setProducts((prev) => prev.filter((p) => p.id !== id));
    } catch (err) {
      alert(`Purchase failed: ${err.message}`);
    } finally {
      setPurchasingId(null);
    }
  }

  return {
    products,
    loading,
    error,
    purchasingId,
    purchaseResult,
    fetchProducts,
    handlePurchase,
    clearPurchaseResult: () => setPurchaseResult(null),
  };
}
