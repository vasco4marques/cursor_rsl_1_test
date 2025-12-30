'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { userAPI } from '@/lib/api';
import { User } from '@/types';

export default function UserDetailPage() {
  const params = useParams();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (params.id) {
      loadUser(Number(params.id));
    }
  }, [params.id]);

  const loadUser = async (id: number) => {
    try {
      setLoading(true);
      const response = await userAPI.get(id);
      setUser(response.data);
    } catch (error) {
      console.error('Error loading user:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="container">Loading...</div>;
  }

  if (!user) {
    return <div className="container">User not found</div>;
  }

  return (
    <div>
      <div className="header">
        <h1>User {user.login}</h1>
        <nav className="nav">
          <Link href="/users">Back to Users</Link>
        </nav>
      </div>
      <div className="container">
        <div className="card">
          <h2>User Details</h2>
          <div className="form-group">
            <label>Login:</label>
            <p>{user.login}</p>
          </div>
          <div className="form-group">
            <label>First Name:</label>
            <p>{user.firsName}</p>
          </div>
          <div className="form-group">
            <label>Last Name:</label>
            <p>{user.lastName}</p>
          </div>
          <div className="form-group">
            <label>Email:</label>
            <p>{user.email}</p>
          </div>
          <div className="form-group">
            <label>Role:</label>
            <p>{user.userRole}</p>
          </div>
          <div className="form-group">
            <label>Active:</label>
            <p>{user.active ? 'Yes' : 'No'}</p>
          </div>
          <div style={{ marginTop: '1.5rem' }}>
            <Link href={`/users/${user.ID}/edit`} className="btn btn-warning">
              Edit User
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

