'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { closedInvoiceAPI, authAPI } from '@/lib/api';
import { ClosedInvoice, UserRoleKind } from '@/types';
import { format } from 'date-fns';

export default function ClosedInvoicesPage() {
  const [closedInvoices, setClosedInvoices] = useState<ClosedInvoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    checkAuth();
    loadClosedInvoices();
  }, []);

  const checkAuth = async () => {
    try {
      const response = await authAPI.currentUser();
      setUser(response.data.user);
      if (response.data.user?.userRole !== UserRoleKind.ADMIN) {
        window.location.href = '/';
      }
    } catch (error) {
      window.location.href = '/login';
    }
  };

  const loadClosedInvoices = async () => {
    try {
      setLoading(true);
      const response = await closedInvoiceAPI.list();
      setClosedInvoices(response.data.results || response.data);
    } catch (error) {
      console.error('Error loading closed invoices:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="container">Loading...</div>;
  }

  if (!user || user.userRole !== UserRoleKind.ADMIN) {
    return null;
  }

  return (
    <div>
      <div className="header">
        <h1>Archived Invoices</h1>
        <nav className="nav">
          <Link href="/">Home</Link>
          <Link href="/archive">Archive Invoices</Link>
          <Link href="/invoices">Active Invoices</Link>
        </nav>
      </div>
      <div className="container">
        <div className="card">
          <h2>Closed Invoices Archive</h2>
          <p>This page displays all archived (closed) invoices from previous years.</p>
        </div>

        {closedInvoices.length === 0 ? (
          <div className="card">
            <p>No archived invoices found.</p>
          </div>
        ) : (
          <>
            <div style={{ marginBottom: '1rem', display: 'flex', gap: '1rem' }}>
              <button
                className="btn btn-primary"
                onClick={() => {
                  const dataStr = JSON.stringify(closedInvoices, null, 2);
                  const dataBlob = new Blob([dataStr], { type: 'application/json' });
                  const url = URL.createObjectURL(dataBlob);
                  const link = document.createElement('a');
                  link.href = url;
                  link.download = `archived_invoices_${new Date().getFullYear()}.json`;
                  link.click();
                  URL.revokeObjectURL(url);
                }}
              >
                Export All to JSON
              </button>
            </div>
            <table className="table">
              <thead>
                <tr>
                  <th>Invoice ID</th>
                  <th>Customer</th>
                  <th>Creation Date</th>
                  <th>Approval Date</th>
                  <th>Paid Date</th>
                  <th>Total (without VAT)</th>
                  <th>Total (with VAT)</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {closedInvoices.map((invoice) => (
                  <tr key={invoice.ID}>
                    <td>{invoice.ID}</td>
                    <td>{invoice.customerID_detail?.Name || invoice.customerID}</td>
                    <td>{format(new Date(invoice.dateCreation), 'yyyy-MM-dd')}</td>
                    <td>{invoice.dateApproval ? format(new Date(invoice.dateApproval), 'yyyy-MM-dd') : '-'}</td>
                    <td>{invoice.datePaid ? format(new Date(invoice.datePaid), 'yyyy-MM-dd') : '-'}</td>
                    <td>{typeof invoice.totalValueWithoutVAT === 'number' ? invoice.totalValueWithoutVAT.toFixed(2) : parseFloat(invoice.totalValueWithoutVAT || '0').toFixed(2)}€</td>
                    <td>{typeof invoice.totalValueWithVAT === 'number' ? invoice.totalValueWithVAT.toFixed(2) : parseFloat(invoice.totalValueWithVAT || '0').toFixed(2)}€</td>
                    <td>
                      <button
                        className="btn btn-primary"
                        onClick={() => {
                          const dataStr = JSON.stringify(invoice, null, 2);
                          const dataBlob = new Blob([dataStr], { type: 'application/json' });
                          const url = URL.createObjectURL(dataBlob);
                          const link = document.createElement('a');
                          link.href = url;
                          link.download = `archived_invoice_${invoice.ID}.json`;
                          link.click();
                          URL.revokeObjectURL(url);
                        }}
                      >
                        Export
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        )}
      </div>
    </div>
  );
}

