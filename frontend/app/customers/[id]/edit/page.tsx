'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { customerAPI } from '@/lib/api';
import { Customer } from '@/types';

export default function EditCustomerPage() {
  const params = useParams();
  const router = useRouter();
  const [formData, setFormData] = useState<Partial<Customer>>({});
  const [loading, setLoading] = useState(false);
  const [loadingData, setLoadingData] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (params.id) {
      loadCustomer(Number(params.id));
    }
  }, [params.id]);

  const loadCustomer = async (id: number) => {
    try {
      setLoadingData(true);
      const response = await customerAPI.get(id);
      setFormData(response.data);
    } catch (error) {
      console.error('Error loading customer:', error);
      setError('Failed to load customer');
    } finally {
      setLoadingData(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await customerAPI.update(Number(params.id), formData);
      router.push('/customers');
    } catch (error: any) {
      setError(error.response?.data?.error || error.response?.data?.message || 'Failed to update customer');
    } finally {
      setLoading(false);
    }
  };

  if (loadingData) {
    return <div className="container">Loading...</div>;
  }

  return (
    <div>
      <div className="header">
        <h1>Edit Customer</h1>
        <nav className="nav">
          <Link href="/customers">Back to Customers</Link>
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
                value={formData.Name || ''}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Fiscal ID *</label>
              <input
                type="text"
                name="fiscalID"
                value={formData.fiscalID || ''}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Bank ID (IBAN)</label>
              <input
                type="text"
                name="BankID"
                value={formData.BankID || ''}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label>Email</label>
              <input
                type="email"
                name="email"
                value={formData.email || ''}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label>Phone *</label>
              <input
                type="text"
                name="phone"
                value={formData.phone || ''}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Address</label>
              <textarea
                name="address"
                value={formData.address || ''}
                onChange={handleChange}
                rows={3}
              />
            </div>

            <div className="form-group">
              <label>Additional Contact</label>
              <textarea
                name="additional_contact"
                value={formData.additional_contact || ''}
                onChange={handleChange}
                rows={3}
              />
            </div>
          </div>

          <div className="form-actions">
            <button type="submit" className="btn btn-success" disabled={loading}>
              {loading ? 'Updating...' : 'Update Customer'}
            </button>
            <Link href="/customers" className="btn btn-danger">
              Cancel
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}

