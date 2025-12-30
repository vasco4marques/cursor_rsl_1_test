'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { customerAPI, customerVIPAPI } from '@/lib/api';
import { Customer, CustomerVIP } from '@/types';

export default function NewCustomerPage() {
  const router = useRouter();
  const [formData, setFormData] = useState<Partial<Customer>>({
    Name: '',
    fiscalID: '',
    BankID: '',
    email: '',
    phone: '',
    address: '',
    additional_contact: '',
  });
  const [isVIP, setIsVIP] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isVIP) {
        const vipData = { ...formData, discountRate: 20 } as Partial<CustomerVIP>;
        await customerVIPAPI.create(vipData);
      } else {
        await customerAPI.create(formData);
      }
      router.push('/customers');
    } catch (error: any) {
      setError(error.response?.data?.error || error.response?.data?.message || 'Failed to create customer');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="header">
        <h1>New Customer</h1>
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
                value={formData.Name}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Fiscal ID *</label>
              <input
                type="text"
                name="fiscalID"
                value={formData.fiscalID}
                onChange={handleChange}
                required
                placeholder="999 888 777"
              />
            </div>

            <div className="form-group">
              <label>Bank ID (IBAN)</label>
              <input
                type="text"
                name="BankID"
                value={formData.BankID}
                onChange={handleChange}
                placeholder="PT50 0000 0000 0000 0000 0000 0"
              />
            </div>

            <div className="form-group">
              <label>Email</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label>Phone *</label>
              <input
                type="text"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Address</label>
              <textarea
                name="address"
                value={formData.address}
                onChange={handleChange}
                rows={3}
              />
            </div>

            <div className="form-group">
              <label>Additional Contact</label>
              <textarea
                name="additional_contact"
                value={formData.additional_contact}
                onChange={handleChange}
                rows={3}
              />
            </div>

            <div className="form-group">
              <label>
                <input
                  type="checkbox"
                  checked={isVIP}
                  onChange={(e) => setIsVIP(e.target.checked)}
                />
                {' '}VIP Customer (with discount rate)
              </label>
            </div>
          </div>

          <div className="form-actions">
            <button type="submit" className="btn btn-success" disabled={loading}>
              {loading ? 'Creating...' : 'Create Customer'}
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

