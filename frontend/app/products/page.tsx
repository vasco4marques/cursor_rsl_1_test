'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { productAPI } from '@/lib/api';
import { Product } from '@/types';

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    loadProducts();
  }, [search]);

  const loadProducts = async () => {
    try {
      setLoading(true);
      const params = search ? { search } : {};
      const response = await productAPI.list(params);
      setProducts(response.data.results || response.data);
    } catch (error) {
      console.error('Error loading products:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this product?')) return;
    try {
      await productAPI.delete(id);
      loadProducts();
    } catch (error: any) {
      console.error('Error deleting product:', error);
      const errorMessage = error.response?.data?.error || error.response?.data?.message || 'Failed to delete product';
      alert(errorMessage);
    }
  };

  if (loading) {
    return <div className="container">Loading...</div>;
  }

  return (
    <div>
      <div className="header">
        <h1>Products</h1>
        <nav className="nav">
          <Link href="/">Home</Link>
          <Link href="/products/new">New Product</Link>
        </nav>
      </div>
      <div className="container">
        <div style={{ marginBottom: '1rem' }}>
          <input
            type="text"
            placeholder="Search products..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ padding: '0.5rem', width: '300px' }}
          />
        </div>

        <table className="table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Description</th>
              <th>VAT Code</th>
              <th>Price (without VAT)</th>
              <th>Price (with VAT)</th>
              <th>Size</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {products.map((product) => (
              <tr key={product.ID}>
                <td>{product.ID}</td>
                <td>{product.Name}</td>
                <td>{product.Description || '-'}</td>
                <td>{product.VATCode_detail?.Name || product.VATCode}</td>
                <td>{typeof product.Value === 'number' ? product.Value.toFixed(2) : parseFloat(product.Value || '0').toFixed(2)}</td>
                <td>{typeof product.ValueWithVAT === 'number' ? product.ValueWithVAT.toFixed(2) : parseFloat(product.ValueWithVAT || '0').toFixed(2)}</td>
                <td>{product.size || '-'}</td>
                <td>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <Link href={`/products/${product.ID}`} className="btn btn-primary">
                      View
                    </Link>
                    <Link
                      href={`/products/${product.ID}/edit`}
                      className="btn btn-warning"
                    >
                      Edit
                    </Link>
                    <button
                      className="btn btn-danger"
                      onClick={() => handleDelete(product.ID)}
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

