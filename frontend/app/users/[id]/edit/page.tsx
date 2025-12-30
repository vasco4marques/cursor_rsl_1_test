'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { userAPI } from '@/lib/api';
import { User, UserRoleKind } from '@/types';

export default function EditUserPage() {
  const params = useParams();
  const router = useRouter();
  const [formData, setFormData] = useState<Partial<User>>({});
  const [loading, setLoading] = useState(false);
  const [loadingData, setLoadingData] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (params.id) {
      loadUser(Number(params.id));
    }
  }, [params.id]);

  const loadUser = async (id: number) => {
    try {
      setLoadingData(true);
      const response = await userAPI.get(id);
      setFormData(response.data);
    } catch (error) {
      console.error('Error loading user:', error);
      setError('Failed to load user');
    } finally {
      setLoadingData(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    setFormData({ 
      ...formData, 
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value 
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await userAPI.update(Number(params.id), formData);
      router.push('/users');
    } catch (error: any) {
      setError(error.response?.data?.error || error.response?.data?.message || 'Failed to update user');
    } finally {
      setLoading(false);
    }
  };

  if (loadingData) {
    return <div className="container">Loading...</div>;
  }

  return (
    <div>
      <div className="header">
        <h1>Edit User</h1>
        <nav className="nav">
          <Link href="/users">Back to Users</Link>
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
              <label>Login (Username) *</label>
              <input
                type="text"
                name="login"
                value={formData.login || ''}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Password (leave blank to keep current)</label>
              <input
                type="password"
                name="password"
                value=""
                onChange={handleChange}
                placeholder="Enter new password or leave blank"
              />
            </div>

            <div className="form-group">
              <label>First Name *</label>
              <input
                type="text"
                name="firsName"
                value={formData.firsName || ''}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Last Name *</label>
              <input
                type="text"
                name="lastName"
                value={formData.lastName || ''}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Email *</label>
              <input
                type="email"
                name="email"
                value={formData.email || ''}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>User Role *</label>
              <select
                name="userRole"
                value={formData.userRole || UserRoleKind.OPERATOR}
                onChange={handleChange}
                required
              >
                <option value={UserRoleKind.ADMIN}>Admin</option>
                <option value={UserRoleKind.MANAGER}>Manager</option>
                <option value={UserRoleKind.OPERATOR}>Operator</option>
                <option value={UserRoleKind.CUSTOMER}>Customer</option>
              </select>
            </div>

            <div className="form-group">
              <label>
                <input
                  type="checkbox"
                  name="active"
                  checked={formData.active || false}
                  onChange={handleChange}
                />
                {' '}Active
              </label>
            </div>
          </div>

          <div className="form-actions">
            <button type="submit" className="btn btn-success" disabled={loading}>
              {loading ? 'Updating...' : 'Update User'}
            </button>
            <Link href="/users" className="btn btn-danger">
              Cancel
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}

