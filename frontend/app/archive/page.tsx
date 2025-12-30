'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { invoiceAPI, authAPI } from '@/lib/api';
import { UserRoleKind } from '@/types';
import { format } from 'date-fns';

export default function ArchivePage() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [archiving, setArchiving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear() - 1);
  
  // Generate list of years (from 10 years ago to current year)
  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 11 }, (_, i) => currentYear - i);

  useEffect(() => {
    checkAuth();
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
    } finally {
      setLoading(false);
    }
  };

  const handleArchive = async () => {
    if (!confirm(`Are you sure you want to archive all paid invoices from ${selectedYear}? This action cannot be undone.`)) {
      return;
    }

    try {
      setArchiving(true);
      setMessage(null);
      console.log('Archiving invoices from year:', selectedYear);
      const response = await invoiceAPI.archivePaidInvoices(selectedYear);
      console.log('Archive response:', response.data);
      
      let messageText = response.data.message || `Successfully archived ${response.data.count || 0} invoices from ${selectedYear}`;
      
      // Add more details if available
      if (response.data.total_found !== undefined) {
        if (response.data.total_found === 0) {
          messageText = `No paid invoices found for year ${selectedYear}. Only invoices with status "Paid" can be archived.`;
        } else if (response.data.count === 0 && response.data.already_archived > 0) {
          messageText = `All ${response.data.already_archived} paid invoices from ${selectedYear} were already archived.`;
        }
      }
      
      setMessage({
        type: response.data.count > 0 ? 'success' : 'error',
        text: messageText
      });
    } catch (error: any) {
      console.error('Archive error:', error);
      setMessage({
        type: 'error',
        text: error.response?.data?.error || error.response?.data?.message || 'Failed to archive invoices'
      });
    } finally {
      setArchiving(false);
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
        <h1>Archive Invoices</h1>
        <nav className="nav">
          <Link href="/">Home</Link>
          <Link href="/invoices">Invoices</Link>
          <Link href="/archive/closed">View Archived Invoices</Link>
        </nav>
      </div>
      <div className="container">
        <div className="card">
          <h2>Archive Paid Invoices (Annual)</h2>
          <p>
            This function archives all <strong>paid</strong> invoices from a selected year to the closed invoices archive.
            According to the specification, this should be done at the beginning of each year.
          </p>
          <p style={{ color: '#856404', backgroundColor: '#fff3cd', padding: '0.75rem', borderRadius: '4px', marginTop: '1rem' }}>
            <strong>Important:</strong> Only invoices with status "Paid" will be archived. Invoices that are Pending, Approved, or Issued will not be archived.
          </p>
          
          <div className="form-group" style={{ marginTop: '1.5rem' }}>
            <label>Select Year to Archive *</label>
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(Number(e.target.value))}
              style={{ padding: '0.5rem', fontSize: '1rem', width: '200px' }}
            >
              {years.map((year) => (
                <option key={year} value={year}>
                  {year}
                </option>
              ))}
            </select>
            <small style={{ display: 'block', color: '#666', marginTop: '0.5rem' }}>
              All <strong>paid</strong> invoices from the selected year will be archived (based on paid date, or creation date if paid date is not set).
            </small>
          </div>

          <p style={{ color: '#856404', backgroundColor: '#fff3cd', padding: '1rem', borderRadius: '4px', marginTop: '1rem' }}>
            <strong>Note:</strong> This action will:
            <ul style={{ marginTop: '0.5rem', marginLeft: '1.5rem' }}>
              <li>Create archive records for all paid invoices from {selectedYear}</li>
              <li>Mark the original invoices as "Archived/Deleted" (they will no longer appear in the active invoices list)</li>
              <li>Store archived copies in the closed invoices table</li>
              <li>Skip invoices that are already archived</li>
            </ul>
          </p>

          {message && (
            <div style={{
              padding: '0.75rem',
              marginTop: '1rem',
              backgroundColor: message.type === 'success' ? '#d1ecf1' : '#f8d7da',
              color: message.type === 'success' ? '#0c5460' : '#721c24',
              borderRadius: '4px'
            }}>
              {message.text}
            </div>
          )}

          <div style={{ marginTop: '1.5rem', display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
            <button
              className="btn btn-primary"
              onClick={handleArchive}
              disabled={archiving}
            >
              {archiving ? 'Archiving...' : `Archive and Export Paid Invoices from ${selectedYear}`}
            </button>
            <Link href="/archive/closed" className="btn btn-warning">
              View Archived Invoices
            </Link>
          </div>
        </div>

        <div className="card" style={{ marginTop: '2rem' }}>
          <h3>About Archiving</h3>
          <ul style={{ lineHeight: '1.8' }}>
            <li><strong>Only invoices with status "Paid" can be archived</strong></li>
            <li>Invoices are matched by their <strong>paid date</strong> (or creation date if paid date is not set)</li>
            <li>You can select any year to archive paid invoices from that year</li>
            <li>Archived invoices are stored in the ClosedInvoice table</li>
            <li>Original invoices remain in the system</li>
            <li>Invoices that are already archived will be skipped</li>
            <li>This process is typically performed at the beginning of each year</li>
            <li>Only administrators can perform this action</li>
          </ul>
          <div style={{ marginTop: '1rem', padding: '1rem', backgroundColor: '#e7f3ff', borderRadius: '4px' }}>
            <strong>Note:</strong> If you see "0 invoices archived", it means there are no invoices with status "Paid" 
            from the selected year. Make sure your invoices have been marked as "Paid" (not just Approved or Issued).
          </div>
        </div>
      </div>
    </div>
  );
}

