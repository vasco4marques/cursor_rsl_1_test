'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { invoiceAPI, authAPI } from '@/lib/api';
import { Invoice, InvoiceStatusKind, UserRoleKind } from '@/types';
import { format } from 'date-fns';

export default function InvoicesPage() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    loadUser();
    loadInvoices();
  }, [statusFilter]);

  const loadUser = async () => {
    try {
      const response = await authAPI.currentUser();
      setUser(response.data.user);
    } catch (error) {
      // Not authenticated
    }
  };

  const loadInvoices = async () => {
    try {
      setLoading(true);
      const params = statusFilter ? { status: statusFilter } : {};
      const response = await invoiceAPI.list(params);
      setInvoices(response.data.results || response.data);
    } catch (error) {
      console.error('Error loading invoices:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (id: number) => {
    try {
      await invoiceAPI.approve(id);
      loadInvoices();
    } catch (error) {
      console.error('Error approving invoice:', error);
      alert('Failed to approve invoice');
    }
  };

  const handleReject = async (id: number) => {
    try {
      await invoiceAPI.reject(id);
      loadInvoices();
    } catch (error) {
      console.error('Error rejecting invoice:', error);
      alert('Failed to reject invoice');
    }
  };

  const handleIssue = async (id: number) => {
    try {
      await invoiceAPI.issue(id);
      loadInvoices();
    } catch (error) {
      console.error('Error issuing invoice:', error);
      alert('Failed to issue invoice');
    }
  };

  const handleConfirmPayment = async (id: number) => {
    try {
      await invoiceAPI.confirmPayment(id);
      loadInvoices();
    } catch (error) {
      console.error('Error confirming payment:', error);
      alert('Failed to confirm payment');
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this invoice?')) return;
    try {
      await invoiceAPI.deleteInvoice(id);
      loadInvoices();
    } catch (error) {
      console.error('Error deleting invoice:', error);
      alert('Failed to delete invoice');
    }
  };

  const getStatusClass = (status: string) => {
    const statusMap: Record<string, string> = {
      [InvoiceStatusKind.PENDING]: 'status-pending',
      [InvoiceStatusKind.APPROVED]: 'status-approved',
      [InvoiceStatusKind.REJECTED]: 'status-rejected',
      [InvoiceStatusKind.ISSUED]: 'status-issued',
      [InvoiceStatusKind.PAID]: 'status-paid',
    };
    return statusMap[status] || '';
  };

  if (loading) {
    return <div className="container">Loading...</div>;
  }

  return (
    <div>
      <div className="header">
        <h1>Invoices</h1>
        <nav className="nav">
          <Link href="/">Home</Link>
          <Link href="/invoices/new">New Invoice</Link>
          {user?.userRole === UserRoleKind.ADMIN && (
            <>
              <Link href="/archive">Archive</Link>
              <Link href="/archive/closed">Archived</Link>
            </>
          )}
        </nav>
      </div>
      <div className="container">
        <div style={{ marginBottom: '1rem', display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <label>
            Filter by Status:
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              style={{ marginLeft: '0.5rem', padding: '0.5rem' }}
            >
              <option value="">All (excluding archived)</option>
              <option value={InvoiceStatusKind.PENDING}>Pending</option>
              <option value={InvoiceStatusKind.APPROVED}>Approved</option>
              <option value={InvoiceStatusKind.REJECTED}>Rejected</option>
              <option value={InvoiceStatusKind.ISSUED}>Issued</option>
              <option value={InvoiceStatusKind.PAID}>Paid</option>
              <option value={InvoiceStatusKind.DELETED}>Archived/Deleted</option>
            </select>
          </label>
        </div>

        <table className="table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Customer</th>
              <th>Creation Date</th>
              <th>Status</th>
              <th>Value</th>
              <th>Value with VAT</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {invoices.map((invoice) => (
              <tr key={invoice.ID}>
                <td>{invoice.ID}</td>
                <td>{invoice.customer_detail?.Name || invoice.customer}</td>
                <td>{format(new Date(invoice.creationDate), 'yyyy-MM-dd')}</td>
                <td>
                  <span className={`status-badge ${getStatusClass(invoice.Status)}`}>
                    {invoice.Status}
                  </span>
                </td>
                <td>{typeof invoice.Value === 'number' ? invoice.Value.toFixed(2) : parseFloat(invoice.Value || '0').toFixed(2)}</td>
                <td>{typeof invoice.ValueWithVAT === 'number' ? invoice.ValueWithVAT.toFixed(2) : parseFloat(invoice.ValueWithVAT || '0').toFixed(2)}</td>
                <td>
                  <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                    <Link href={`/invoices/${invoice.ID}`} className="btn btn-primary">
                      View
                    </Link>
                    {invoice.Status === InvoiceStatusKind.PENDING && (
                      <>
                        <button
                          className="btn btn-success"
                          onClick={() => handleApprove(invoice.ID)}
                        >
                          Approve
                        </button>
                        <button
                          className="btn btn-danger"
                          onClick={() => handleReject(invoice.ID)}
                        >
                          Reject
                        </button>
                        <button
                          className="btn btn-danger"
                          onClick={() => handleDelete(invoice.ID)}
                        >
                          Delete
                        </button>
                      </>
                    )}
                    {invoice.Status === InvoiceStatusKind.APPROVED && (
                      <button
                        className="btn btn-warning"
                        onClick={() => handleIssue(invoice.ID)}
                      >
                        Issue
                      </button>
                    )}
                    {invoice.Status === InvoiceStatusKind.ISSUED && (
                      <button
                        className="btn btn-success"
                        onClick={() => handleConfirmPayment(invoice.ID)}
                      >
                        Confirm Payment
                      </button>
                    )}
                    {(invoice.Status === InvoiceStatusKind.APPROVED ||
                      invoice.Status === InvoiceStatusKind.ISSUED ||
                      invoice.Status === InvoiceStatusKind.PAID) && (
                      <>
                        <button
                          className="btn btn-primary"
                          onClick={async () => {
                            try {
                              const response = await invoiceAPI.print(invoice.ID);
                              const printWindow = window.open('', '_blank');
                              if (printWindow) {
                                printWindow.document.write(`
                                  <html>
                                    <head><title>Invoice ${invoice.ID}</title></head>
                                    <body style="font-family: Arial, sans-serif; padding: 20px;">
                                      <h1>Invoice #${response.data.ID}</h1>
                                      <p><strong>Customer:</strong> ${response.data.customer_detail?.Name || response.data.customer}</p>
                                      <p><strong>Creation Date:</strong> ${new Date(response.data.creationDate).toLocaleDateString()}</p>
                                      ${response.data.dateIssue ? `<p><strong>Issue Date:</strong> ${new Date(response.data.dateIssue).toLocaleDateString()}</p>` : ''}
                                      <p><strong>Status:</strong> ${response.data.Status}</p>
                                      <h2>Invoice Lines</h2>
                                      <table border="1" cellpadding="5" cellspacing="0" style="width: 100%; border-collapse: collapse;">
                                        <thead>
                                          <tr>
                                            <th>Product</th>
                                            <th>Quantity</th>
                                            <th>Price</th>
                                            <th>VAT</th>
                                            <th>Total</th>
                                          </tr>
                                        </thead>
                                        <tbody>
                                          ${response.data.lines?.map((line: any) => `
                                            <tr>
                                              <td>${line.productID_detail?.Name || line.productID}</td>
                                              <td>${line.quantity}</td>
                                              <td>${typeof line.productPrice === 'number' ? line.productPrice.toFixed(2) : parseFloat(line.productPrice || '0').toFixed(2)}€</td>
                                              <td>${typeof line.productVAT === 'number' ? line.productVAT.toFixed(2) : parseFloat(line.productVAT || '0').toFixed(2)}%</td>
                                              <td>${typeof line.ValueWithVAT === 'number' ? line.ValueWithVAT.toFixed(2) : parseFloat(line.ValueWithVAT || '0').toFixed(2)}€</td>
                                            </tr>
                                          `).join('') || ''}
                                        </tbody>
                                      </table>
                                      <h3>Total: ${typeof response.data.ValueWithVAT === 'number' ? response.data.ValueWithVAT.toFixed(2) : parseFloat(response.data.ValueWithVAT || '0').toFixed(2)}€</h3>
                                    </body>
                                  </html>
                                `);
                                printWindow.document.close();
                                printWindow.print();
                              }
                            } catch (error) {
                              console.error('Error printing invoice:', error);
                              alert('Failed to print invoice');
                            }
                          }}
                        >
                          Print
                        </button>
                        <button
                          className="btn btn-warning"
                          onClick={async () => {
                            try {
                              const response = await invoiceAPI.print(invoice.ID);
                              const dataStr = JSON.stringify(response.data, null, 2);
                              const dataBlob = new Blob([dataStr], { type: 'application/json' });
                              const url = URL.createObjectURL(dataBlob);
                              const link = document.createElement('a');
                              link.href = url;
                              link.download = `invoice_${invoice.ID}.json`;
                              link.click();
                              URL.revokeObjectURL(url);
                            } catch (error) {
                              console.error('Error exporting invoice:', error);
                              alert('Failed to export invoice');
                            }
                          }}
                        >
                          Export
                        </button>
                      </>
                    )}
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

