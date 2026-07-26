import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';
import { User, Mail, Lock, ArrowRight, Briefcase, UserCircle } from 'lucide-react';

const Register = () => {
  const [formData, setFormData] = useState({ name: '', email: '', password: '' });
  const [role, setRole] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!role) {
      toast.error('Please select your role');
      return;
    }
    setLoading(true);
    try {
      const user = await register(formData.name, formData.email, formData.password, role);
      toast.success('Account created successfully!');
      navigate('/');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 50%, #3730a3 100%)',
      padding: '20px'
    }}>
      <div style={{
        background: 'white',
        borderRadius: '24px',
        padding: '48px',
        width: '100%',
        maxWidth: '440px',
        boxShadow: '0 25px 80px rgba(0,0,0,0.3)'
      }}>
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <div style={{
            width: '64px',
            height: '64px',
            background: 'linear-gradient(135deg, #4f46e5, #7c3aed)',
            borderRadius: '16px',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '28px',
            marginBottom: '16px'
          }}>🚀</div>
          <h2 style={{ fontSize: '24px', fontWeight: '800', color: '#111827' }}>Join HR Portal</h2>
          <p style={{ color: '#6b7280', fontSize: '14px', marginTop: '4px' }}>Create your account to get started</p>
        </div>

        <form onSubmit={handleSubmit}>
          {/* Role Selection */}
          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#4b5563', marginBottom: '8px' }}>
              I am a...
            </label>
            <div style={{ display: 'flex', gap: '12px' }}>
              <div
                onClick={() => setRole('hr')}
                style={{
                  flex: 1,
                  padding: '16px',
                  border: `2px solid ${role === 'hr' ? '#4f46e5' : '#e5e7eb'}`,
                  borderRadius: '12px',
                  textAlign: 'center',
                  cursor: 'pointer',
                  background: role === 'hr' ? '#e0e7ff' : 'white',
                  transition: 'all 0.2s'
                }}
              >
                <Briefcase size={24} style={{ marginBottom: '8px', color: role === 'hr' ? '#4f46e5' : '#6b7280' }} />
                <div style={{ fontWeight: '600', fontSize: '14px', color: '#111827' }}>HR / Recruiter</div>
                <div style={{ fontSize: '12px', color: '#6b7280', marginTop: '2px' }}>Post jobs & manage</div>
              </div>
              <div
                onClick={() => setRole('applicant')}
                style={{
                  flex: 1,
                  padding: '16px',
                  border: `2px solid ${role === 'applicant' ? '#4f46e5' : '#e5e7eb'}`,
                  borderRadius: '12px',
                  textAlign: 'center',
                  cursor: 'pointer',
                  background: role === 'applicant' ? '#e0e7ff' : 'white',
                  transition: 'all 0.2s'
                }}
              >
                <UserCircle size={24} style={{ marginBottom: '8px', color: role === 'applicant' ? '#4f46e5' : '#6b7280' }} />
                <div style={{ fontWeight: '600', fontSize: '14px', color: '#111827' }}>Job Seeker</div>
                <div style={{ fontSize: '12px', color: '#6b7280', marginTop: '2px' }}>Apply & track</div>
              </div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '18px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#4b5563', marginBottom: '6px' }}>Full Name</label>
              <div style={{ position: 'relative' }}>
                <User size={18} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
                <input type="text" name="name" value={formData.name} onChange={handleChange} placeholder="John Doe" required
                  style={{ width: '100%', padding: '12px 16px 12px 44px', border: '1.5px solid #e5e7eb', borderRadius: '12px', fontSize: '14px', outline: 'none' }} />
              </div>
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#4b5563', marginBottom: '6px' }}>Email</label>
              <div style={{ position: 'relative' }}>
                <Mail size={18} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
                <input type="email" name="email" value={formData.email} onChange={handleChange} placeholder="john@email.com" required
                  style={{ width: '100%', padding: '12px 16px 12px 44px', border: '1.5px solid #e5e7eb', borderRadius: '12px', fontSize: '14px', outline: 'none' }} />
              </div>
            </div>
          </div>

          <div style={{ marginBottom: '24px' }}>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#4b5563', marginBottom: '6px' }}>Password</label>
            <div style={{ position: 'relative' }}>
              <Lock size={18} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
              <input type="password" name="password" value={formData.password} onChange={handleChange} placeholder="Min 6 characters" required minLength={6}
                style={{ width: '100%', padding: '12px 16px 12px 44px', border: '1.5px solid #e5e7eb', borderRadius: '12px', fontSize: '14px', outline: 'none' }} />
            </div>
          </div>

          <button type="submit" disabled={loading}
            style={{
              width: '100%', padding: '14px', background: 'linear-gradient(135deg, #4f46e5, #7c3aed)', color: 'white',
              border: 'none', borderRadius: '12px', fontSize: '15px', fontWeight: '600', cursor: loading ? 'not-allowed' : 'pointer',
              opacity: loading ? 0.7 : 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px'
            }}>
            {loading ? 'Creating...' : 'Create Account'}
            {!loading && <ArrowRight size={18} />}
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: '20px', fontSize: '13px', color: '#6b7280' }}>
          Already have an account? <Link to="/login" style={{ color: '#4f46e5', fontWeight: '600', textDecoration: 'none' }}>Sign in</Link>
        </div>
      </div>
    </div>
  );
};

export default Register;
