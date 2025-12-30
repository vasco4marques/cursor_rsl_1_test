'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { customerAPI, customerVIPAPI } from '@/lib/api';
import { Customer, CustomerVIP } from '@/types';

export default function CustomersPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    loadCustomers();
  }, [search]);

  const loadCustomers = async () => {
    try {
      setLoading(true);
      const params = search ? { search } : {};
      const [customersResponse, vipResponse] = await Promise.all([
        customerAPI.list(params),
        customerVIPAPI.list().catch(() => ({ data: { results: [], data: [] } }))
      ]);
      const regularCustomers = customersResponse.data.results || customersResponse.data;
      const vipCustomers = vipResponse.data.results || vipResponse.data;
      // Combine and mark VIP customers
      const allCustomers = [
        ...regularCustomers,
        ...vipCustomers.map((vip: CustomerVIP) => ({ ...vip, isVIP: true }))
      ];
      setCustomers(allCustomers);
    } catch (error) {
      console.error('Error loading customers:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this customer?')) return;
    try {
      await customerAPI.delete(id);
      loadCustomers();
    } catch (error) {
      console.error('Error deleting customer:', error);
      alert('Failed to delete customer');
    }
  };

  if (loading) {
    return <div className="container">Loading...</div>;
  }

  return (
    <div>
      <div className="header">
        <h1>Customers</h1>
        <nav className="nav">
          <Link href="/">Home</Link>
          <Link href="/customers/new">New Customer</Link>
        </nav>
      </div>
      <div className="container">
        <div style={{ marginBottom: '1rem' }}>
          <input
            type="text"
            placeholder="Search customers..."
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
                <th>Fiscal ID</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Type</th>
                <th>Actions</th>
              </tr>
          </thead>
          <tbody>
            {customers.map((customer) => (
              <tr key={customer.ID}>
                <td>{customer.ID}</td>
                <td>{customer.Name}</td>
                <td>{customer.fiscalID}</td>
                <td>{customer.email || '-'}</td>
                <td>{customer.phone}</td>
                <td>
                  {(customer as any).isVIP || (customer as CustomerVIP).discountRate ? (
                    <span style={{ color: '#f39c12', fontWeight: 'bold' }}>VIP ({(customer as CustomerVIP).discountRate || 20}%)</span>
                  ) : (
                    <span>Regular</span>
                  )}
                </td>
                <td>
                  <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                    <Link href={`/customers/${customer.ID}`} className="btn btn-primary">
                      View
                    </Link>
                    <Link
                      href={`/customers/${customer.ID}/edit`}
                      className="btn btn-warning"
                    >
                      Edit
                    </Link>
                    <button
                      className="btn btn-danger"
                      onClick={() => handleDelete(customer.ID)}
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

