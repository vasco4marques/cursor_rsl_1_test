'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { productAPI, vatAPI } from '@/lib/api';
import { Product, VAT, SizeKind } from '@/types';

export default function NewProductPage() {
  const router = useRouter();
  const [vatCategories, setVatCategories] = useState<VAT[]>([]);
  const [formData, setFormData] = useState<Partial<Product>>({
    Name: '',
    Description: '',
    VATCode: 0,
    Value: 0,
    size: undefined,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    loadVATCategories();
  }, []);

  const loadVATCategories = async () => {
    try {
      const response = await vatAPI.list();
      setVatCategories(response.data.results || response.data);
    } catch (error) {
      console.error('Error loading VAT categories:', error);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData({ 
      ...formData, 
      [name]: name === 'VATCode' || name === 'Value' ? Number(value) : (name === 'size' && value === '' ? undefined : value)
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await productAPI.create(formData);
      router.push('/products');
    } catch (error: any) {
      setError(error.response?.data?.error || error.response?.data?.message || 'Failed to create product');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="header">
        <h1>New Product</h1>
        <nav className="nav">
          <Link href="/products">Back to Products</Link>
        </nav>
      </div>
      <div className="container">
        <form onSubmit={handleSubmit}>
          {error && (
            <div style={{ 
              padding: '0.75rem', 
              marginBottom: '1rem', 
              backgroundColor: '#f8d7da', 
              color: '#721c24', 
              borderRadius: '4px' 
            }}>
              {error}
            </div>
          )}
          <div className="card">
            <div className="form-group">
              <label>Name *</label>
              <input
                type="text"
                name="Name"
                value={formData.Name}
                onChange={handleChange}
                required
                maxLength={50}
              />
            </div>

            <div className="form-group">
              <label>Description</label>
              <textarea
                name="Description"
                value={formData.Description || ''}
                onChange={handleChange}
                rows={3}
                maxLength={50}
              />
            </div>

            <div className="form-group">
              <label>VAT Code *</label>
              <select
                name="VATCode"
                value={formData.VATCode || 0}
                onChange={handleChange}
                required
              >
                <option value="0">Select a VAT category</option>
                {vatCategories.map((vat) => (
                  <option key={vat.Code} value={vat.Code}>
                    {vat.Name} ({vat.Value}%)
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Price (without VAT) *</label>
              <input
                type="number"
                name="Value"
                value={formData.Value || ''}
                onChange={handleChange}
                required
                min="0"
                step="0.01"
              />
            </div>

            <div className="form-group">
              <label>Size</label>
              <select
                name="size"
                value={formData.size || ''}
                onChange={handleChange}
              >
                <option value="">None</option>
                <option value={SizeKind.SMALL}>Small</option>
                <option value={SizeKind.REGULAR}>Regular</option>
                <option value={SizeKind.LARGE}>Large</option>
                <option value={SizeKind.EXTRALARGE}>Extra Large</option>
              </select>
            </div>
          </div>

          <div className="form-actions">
            <button type="submit" className="btn btn-success" disabled={loading}>
              {loading ? 'Creating...' : 'Create Product'}
            </button>
            <Link href="/products" className="btn btn-danger">
              Cancel
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}

