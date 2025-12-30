'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { productAPI } from '@/lib/api';
import { Product } from '@/types';

export default function ProductDetailPage() {
  const params = useParams();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (params.id) {
      loadProduct(Number(params.id));
    }
  }, [params.id]);

  const loadProduct = async (id: number) => {
    try {
      setLoading(true);
      const response = await productAPI.get(id);
      setProduct(response.data);
    } catch (error) {
      console.error('Error loading product:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="container">Loading...</div>;
  }

  if (!product) {
    return <div className="container">Product not found</div>;
  }

  return (
    <div>
      <div className="header">
        <h1>Product {product.Name}</h1>
        <nav className="nav">
          <Link href="/products">Back to Products</Link>
        </nav>
      </div>
      <div className="container">
        <div className="card">
          <h2>Product Details</h2>
          <div className="form-group">
            <label>ID:</label>
            <p>{product.ID}</p>
          </div>
          <div className="form-group">
            <label>Name:</label>
            <p>{product.Name}</p>
          </div>
          {product.Description && (
            <div className="form-group">
              <label>Description:</label>
              <p>{product.Description}</p>
            </div>
          )}
          <div className="form-group">
            <label>VAT Code:</label>
            <p>{product.VATCode_detail?.Name || product.VATCode} ({typeof product.VATValue === 'number' ? product.VATValue.toFixed(2) : parseFloat(product.VATValue || '0').toFixed(2)}%)</p>
          </div>
          <div className="form-group">
            <label>Price (without VAT):</label>
            <p>{typeof product.Value === 'number' ? product.Value.toFixed(2) : parseFloat(product.Value || '0').toFixed(2)}€</p>
          </div>
          <div className="form-group">
            <label>Price (with VAT):</label>
            <p>{typeof product.ValueWithVAT === 'number' ? product.ValueWithVAT.toFixed(2) : parseFloat(product.ValueWithVAT || '0').toFixed(2)}€</p>
          </div>
          {product.size && (
            <div className="form-group">
              <label>Size:</label>
              <p>{product.size}</p>
            </div>
          )}
          <div style={{ marginTop: '1.5rem' }}>
            <Link href={`/products/${product.ID}/edit`} className="btn btn-warning">
              Edit Product
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

