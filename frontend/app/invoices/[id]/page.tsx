'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { invoiceAPI } from '@/lib/api';
import { Invoice, InvoiceLine } from '@/types';
import { format } from 'date-fns';

export default function InvoiceDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [invoice, setInvoice] = useState<Invoice | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (params.id) {
      loadInvoice(Number(params.id));
    }
  }, [params.id]);

  const loadInvoice = async (id: number) => {
    try {
      setLoading(true);
      const response = await invoiceAPI.get(id);
      setInvoice(response.data);
    } catch (error) {
      console.error('Error loading invoice:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="container">Loading...</div>;
  }

  if (!invoice) {
    return <div className="container">Invoice not found</div>;
  }

  return (
    <div>
      <div className="header">
        <h1>Invoice {invoice.ID}</h1>
        <nav className="nav">
          <Link href="/invoices">Back to Invoices</Link>
        </nav>
      </div>
      <div className="container">
        <div className="card">
          <h2>Invoice Details</h2>
          <div className="form-group">
            <label>Customer:</label>
            <p>{invoice.customer_detail?.Name || invoice.customer}</p>
          </div>
          <div className="form-group">
            <label>Creation Date:</label>
            <p>{format(new Date(invoice.creationDate), 'yyyy-MM-dd')}</p>
          </div>
          {invoice.approvalDate && (
            <div className="form-group">
              <label>Approval Date:</label>
              <p>{format(new Date(invoice.approvalDate), 'yyyy-MM-dd')}</p>
            </div>
          )}
          {invoice.dateIssue && (
            <div className="form-group">
              <label>Issue Date:</label>
              <p>{format(new Date(invoice.dateIssue), 'yyyy-MM-dd')}</p>
            </div>
          )}
          {invoice.paidDate && (
            <div className="form-group">
              <label>Paid Date:</label>
              <p>{format(new Date(invoice.paidDate), 'yyyy-MM-dd')}</p>
            </div>
          )}
          <div className="form-group">
            <label>Status:</label>
            <p>{invoice.Status}</p>
          </div>
          <div className="form-group">
            <label>Total Value (without VAT):</label>
            <p>{typeof invoice.Value === 'number' ? invoice.Value.toFixed(2) : parseFloat(invoice.Value || '0').toFixed(2)}</p>
          </div>
          <div className="form-group">
            <label>Total Value (with VAT):</label>
            <p>{typeof invoice.ValueWithVAT === 'number' ? invoice.ValueWithVAT.toFixed(2) : parseFloat(invoice.ValueWithVAT || '0').toFixed(2)}</p>
          </div>
        </div>

        <div className="card">
          <h2>Invoice Lines</h2>
          <table className="table">
            <thead>
              <tr>
                <th>Order</th>
                <th>Product</th>
                <th>Quantity</th>
                <th>Price</th>
                <th>VAT</th>
                <th>Value</th>
                <th>Value with VAT</th>
              </tr>
            </thead>
            <tbody>
              {invoice.lines?.map((line: InvoiceLine) => (
                <tr key={line.ID}>
                  <td>{line.order}</td>
                  <td>{line.productID_detail?.Name || line.productID}</td>
                  <td>{line.quantity}</td>
                  <td>{typeof line.productPrice === 'number' ? line.productPrice.toFixed(2) : parseFloat(line.productPrice || '0').toFixed(2)}</td>
                  <td>{typeof line.productVAT === 'number' ? line.productVAT.toFixed(2) : parseFloat(line.productVAT || '0').toFixed(2)}%</td>
                  <td>{typeof line.Value === 'number' ? line.Value.toFixed(2) : parseFloat(line.Value || '0').toFixed(2)}</td>
                  <td>{typeof line.ValueWithVAT === 'number' ? line.ValueWithVAT.toFixed(2) : parseFloat(line.ValueWithVAT || '0').toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

