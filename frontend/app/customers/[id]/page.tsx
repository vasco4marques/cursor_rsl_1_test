'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { customerAPI } from '@/lib/api';
import { Customer } from '@/types';

export default function CustomerDetailPage() {
  const params = useParams();
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (params.id) {
      loadCustomer(Number(params.id));
    }
  }, [params.id]);

  const loadCustomer = async (id: number) => {
    try {
      setLoading(true);
      const response = await customerAPI.get(id);
      setCustomer(response.data);
    } catch (error) {
      console.error('Error loading customer:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="container">Loading...</div>;
  }

  if (!customer) {
    return <div className="container">Customer not found</div>;
  }

  return (
    <div>
      <div className="header">
        <h1>Customer {customer.Name}</h1>
        <nav className="nav">
          <Link href="/customers">Back to Customers</Link>
        </nav>
      </div>
      <div className="container">
        <div className="card">
          <h2>Customer Details</h2>
          <div className="form-group">
            <label>Name:</label>
            <p>{customer.Name}</p>
          </div>
          <div className="form-group">
            <label>Fiscal ID:</label>
            <p>{customer.fiscalID}</p>
          </div>
          {customer.BankID && (
            <div className="form-group">
              <label>Bank ID (IBAN):</label>
              <p>{customer.BankID}</p>
            </div>
          )}
          {customer.email && (
            <div className="form-group">
              <label>Email:</label>
              <p>{customer.email}</p>
            </div>
          )}
          <div className="form-group">
            <label>Phone:</label>
            <p>{customer.phone}</p>
          </div>
          {customer.address && (
            <div className="form-group">
              <label>Address:</label>
              <p>{customer.address}</p>
            </div>
          )}
          {customer.additional_contact && (
            <div className="form-group">
              <label>Additional Contact:</label>
              <p>{customer.additional_contact}</p>
            </div>
          )}
          <div style={{ marginTop: '1.5rem' }}>
            <Link href={`/customers/${customer.ID}/edit`} className="btn btn-warning">
              Edit Customer
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

