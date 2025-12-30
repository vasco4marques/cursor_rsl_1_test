'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { invoiceAPI, customerAPI, productAPI } from '@/lib/api';
import { Customer, Product, InvoiceLine } from '@/types';

export default function NewInvoicePage() {
  const router = useRouter();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [formData, setFormData] = useState({
    customer: '',
    lines: [] as Array<{ productID: number; quantity: number; order: number }>,
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadCustomers();
    loadProducts();
  }, []);

  const loadCustomers = async () => {
    try {
      const response = await customerAPI.list();
      setCustomers(response.data.results || response.data);
    } catch (error) {
      console.error('Error loading customers:', error);
    }
  };

  const loadProducts = async () => {
    try {
      const response = await productAPI.list();
      setProducts(response.data.results || response.data);
    } catch (error) {
      console.error('Error loading products:', error);
    }
  };

  const addLine = () => {
    setFormData({
      ...formData,
      lines: [
        ...formData.lines,
        { productID: 0, quantity: 1, order: formData.lines.length + 1 },
      ],
    });
  };

  const updateLine = (index: number, field: string, value: any) => {
    const newLines = [...formData.lines];
    newLines[index] = { ...newLines[index], [field]: value };
    setFormData({ ...formData, lines: newLines });
  };

  const removeLine = (index: number) => {
    const newLines = formData.lines.filter((_, i) => i !== index);
    // Reorder
    newLines.forEach((line, i) => {
      line.order = i + 1;
    });
    setFormData({ ...formData, lines: newLines });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.customer || formData.lines.length === 0) {
      alert('Please select a customer and add at least one line');
      return;
    }

    // Validate that all lines have valid products
    const invalidLines = formData.lines.filter(line => !line.productID || line.productID === 0);
    if (invalidLines.length > 0) {
      alert('Please select a product for all invoice lines');
      return;
    }

    try {
      setLoading(true);
      const invoiceData = {
        customer: Number(formData.customer),
        lines: formData.lines
          .filter(line => line.productID && line.productID !== 0)
          .map((line) => ({
            productID: line.productID,
            quantity: line.quantity,
            order: line.order,
          })),
      };
      await invoiceAPI.create(invoiceData);
      router.push('/invoices');
    } catch (error: any) {
      console.error('Error creating invoice:', error);
      alert(error.response?.data?.error || error.response?.data?.message || 'Failed to create invoice');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="header">
        <h1>New Invoice</h1>
        <nav className="nav">
          <Link href="/invoices">Back to Invoices</Link>
        </nav>
      </div>
      <div className="container">
        <form onSubmit={handleSubmit}>
          <div className="card">
            <div className="form-group">
              <label>Customer *</label>
              <select
                value={formData.customer}
                onChange={(e) => setFormData({ ...formData, customer: e.target.value })}
                required
              >
                <option value="">Select a customer</option>
                {customers.map((customer) => (
                  <option key={customer.ID} value={customer.ID}>
                    {customer.Name} ({customer.fiscalID})
                  </option>
                ))}
              </select>
            </div>

            <h3>Invoice Lines</h3>
            {formData.lines.map((line, index) => (
              <div key={index} className="card" style={{ marginTop: '1rem' }}>
                <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-end' }}>
                  <div className="form-group" style={{ flex: 1 }}>
                    <label>Product *</label>
                    <select
                      value={line.productID}
                      onChange={(e) =>
                        updateLine(index, 'productID', Number(e.target.value))
                      }
                      required
                    >
                      <option value="0">Select a product</option>
                      {products.map((product) => {
                        const price = typeof product.Value === 'number' ? product.Value : parseFloat(product.Value || '0');
                        return (
                          <option key={product.ID} value={product.ID}>
                            {product.Name} - {price.toFixed(2)}€
                          </option>
                        );
                      })}
                    </select>
                  </div>
                  <div className="form-group" style={{ width: '150px' }}>
                    <label>Quantity *</label>
                    <input
                      type="number"
                      min="1"
                      value={line.quantity}
                      onChange={(e) =>
                        updateLine(index, 'quantity', Number(e.target.value))
                      }
                      required
                    />
                  </div>
                  <button
                    type="button"
                    className="btn btn-danger"
                    onClick={() => removeLine(index)}
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}

            <button
              type="button"
              className="btn btn-primary"
              onClick={addLine}
              style={{ marginTop: '1rem' }}
            >
              Add Line
            </button>
          </div>

          <div className="form-actions">
            <button type="submit" className="btn btn-success" disabled={loading}>
              {loading ? 'Creating...' : 'Create Invoice'}
            </button>
            <Link href="/invoices" className="btn btn-danger">
              Cancel
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}

