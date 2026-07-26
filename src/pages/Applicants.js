import React, { useEffect, useState } from 'react';
import api from '../utils/api';
import { toast } from 'react-toastify';
import { Users, Search, Trash2 } from 'lucide-react';

const Applicants = () => {
  const [applicants, setApplicants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [deletingId, setDeletingId] = useState(null);
  const [pendingDeleteApplicant, setPendingDeleteApplicant] = useState(null);

  useEffect(() => {
    fetchApplicants();
  }, []);

  const fetchApplicants = async () => {
    try {
      setLoading(true);
      const res = await api.get('/users/applicants');
      setApplicants(res.data.applicants);
    } catch (error) {
      toast.error('Failed to load applicants');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteApplicant = async (id) => {
    try {
      setDeletingId(id);
      await api.delete(`/users/${id}`);
      toast.success('Applicant deleted successfully');
      setApplicants((prev) => prev.filter((applicant) => applicant._id !== id));
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete applicant');
    } finally {
      setDeletingId(null);
      setPendingDeleteApplicant(null);
    }
  };

  const filteredApplicants = applicants.filter((applicant) => {
    const text = searchTerm.toLowerCase();
    return (
      applicant.name.toLowerCase().includes(text) ||
      applicant.email.toLowerCase().includes(text)
    );
  });

  if (loading) return <div style={{ textAlign: 'center', padding: '48px' }}>Loading applicants...</div>;

  return (
    <div>
      <div style={{
        background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
        color: 'white', padding: '32px', borderRadius: '16px', marginBottom: '24px'
      }}>
        <h1 style={{ fontSize: '28px', fontWeight: '700', marginBottom: '8px' }}><Users size={28} style={{ verticalAlign: 'middle' }} /> Applicant Management</h1>
        <p style={{ opacity: 0.9, fontSize: '15px' }}>View and remove applicant records directly from the portal.</p>
      </div>

      <div style={{ marginBottom: '20px' }}>
        <div style={{ position: 'relative' }}>
          <Search size={20} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
          <input
            type="text"
            placeholder="Search applicants by name or email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{
              width: '100%', padding: '14px 16px 14px 48px', border: '1.5px solid var(--border)',
              borderRadius: '12px', fontSize: '15px', outline: 'none', background: 'var(--surface)', color: 'var(--text)'
            }}
          />
        </div>
      </div>

      <div style={{ display: 'grid', gap: '16px' }}>
        {filteredApplicants.map((applicant) => (
          <div key={applicant._id} style={{
            background: 'var(--surface)', borderRadius: '16px', padding: '20px', border: '1.5px solid var(--border)',
            boxShadow: 'var(--shadow)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap'
          }}>
            <div>
              <div style={{ fontSize: '16px', fontWeight: '700', color: 'var(--text)' }}>{applicant.name}</div>
              <div style={{ fontSize: '14px', color: 'var(--muted)', marginTop: '4px' }}>{applicant.email}</div>
              <div style={{ fontSize: '12px', color: 'var(--muted)', marginTop: '8px' }}>Registered: {new Date(applicant.createdAt).toLocaleDateString()}</div>
            </div>
            <button
              onClick={() => setPendingDeleteApplicant(applicant)}
              disabled={deletingId === applicant._id}
              style={{
                padding: '10px 16px', borderRadius: '10px', border: 'none',
                background: '#ef4444', color: 'white', fontWeight: '700', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '8px'
              }}
            >
              <Trash2 size={16} />
              {deletingId === applicant._id ? 'Deleting...' : 'Delete Applicant'}
            </button>
          </div>
        ))}

        {filteredApplicants.length === 0 && (
          <div style={{ textAlign: 'center', padding: '40px', color: 'var(--muted)', background: 'var(--surface)', borderRadius: '16px', border: '1.5px solid var(--border)' }}>
            No applicants found.
          </div>
        )}
      </div>

      {pendingDeleteApplicant && (
        <div
          style={{
            position: 'fixed', inset: 0, background: 'rgba(15, 23, 42, 0.7)', display: 'flex',
            alignItems: 'center', justifyContent: 'center', padding: '20px', zIndex: 1000
          }}
          onClick={() => setPendingDeleteApplicant(null)}
        >
          <div
            style={{
              background: 'white', borderRadius: '16px', padding: '24px', width: '100%', maxWidth: '420px',
              boxShadow: '0 20px 50px rgba(0, 0, 0, 0.25)'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <h3 style={{ margin: '0 0 8px', fontSize: '20px', color: '#111827' }}>Delete applicant?</h3>
            <p style={{ margin: '0 0 20px', color: '#6b7280', lineHeight: 1.5 }}>
              This will permanently remove {pendingDeleteApplicant.name} and their applications. This action cannot be undone.
            </p>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button
                type="button"
                onClick={() => setPendingDeleteApplicant(null)}
                style={{ padding: '10px 14px', borderRadius: '10px', border: '1px solid #e5e7eb', background: 'white', cursor: 'pointer' }}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleDeleteApplicant(pendingDeleteApplicant._id)}
                disabled={deletingId === pendingDeleteApplicant._id}
                style={{ padding: '10px 14px', borderRadius: '10px', border: 'none', background: '#ef4444', color: 'white', cursor: 'pointer' }}
              >
                {deletingId === pendingDeleteApplicant._id ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Applicants;
