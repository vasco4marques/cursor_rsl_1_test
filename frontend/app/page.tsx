'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { authAPI } from '@/lib/api';

export default function Home() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const response = await authAPI.currentUser();
      setUser(response.data.user);
    } catch (error) {
      // Not authenticated, redirect to login
      router.push('/login');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await authAPI.logout();
      localStorage.removeItem('user');
      router.push('/login');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  if (loading) {
    return <div className="container">Loading...</div>;
  }

  if (!user) {
    return null; // Will redirect to login
  }

  return (
    <div>
      <div className="header">
        <h1>Billing System</h1>
        <nav className="nav">
          <Link href="/invoices">Invoices</Link>
          <Link href="/customers">Customers</Link>
          <Link href="/products">Products</Link>
          <Link href="/users">Users</Link>
          <span style={{ marginLeft: 'auto', color: 'white', padding: '0.5rem 1rem' }}>
            {user.firsName} {user.lastName} ({user.userRole})
          </span>
          <button onClick={handleLogout} className="btn btn-danger" style={{ marginLeft: '1rem' }}>
            Logout
          </button>
        </nav>
      </div>
      <div className="container">
        <h2>Welcome to Billing System</h2>
        <p>Manage customers, products, and invoices efficiently.</p>
        
        {user.userRole === 'Admin' && (
          <div className="card" style={{ marginTop: '2rem' }}>
            <h3>Administrator Functions</h3>
            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', marginTop: '1rem' }}>
              <Link href="/archive" className="btn btn-primary">
                Archive Paid Invoices
              </Link>
              <Link href="/archive/closed" className="btn btn-primary">
                View Archived Invoices
              </Link>
            </div>
            <p style={{ marginTop: '1rem', color: '#666', fontSize: '0.9rem' }}>
              As an administrator, you can archive paid invoices from the previous year and view the archive.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

