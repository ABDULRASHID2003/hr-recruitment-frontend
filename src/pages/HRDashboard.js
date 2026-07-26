import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';
import { toast } from 'react-toastify';
import { Briefcase, Users, CheckCircle, Clock, XCircle, TrendingUp, Plus, Trash2, Eye, RotateCcw } from 'lucide-react';

const HRDashboard = () => {
  const [stats, setStats] = useState({ received: 0, shortlisted: 0, interview: 0, acquired: 0, rejected: 0, total: 0 });
  const [recentApps, setRecentApps] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [jobModalOpen, setJobModalOpen] = useState(false);
  const [jobForm, setJobForm] = useState({ title: '', department: '', location: '', type: 'Full-time', salary: '', description: '', requirements: '' });
  const [submittingJob, setSubmittingJob] = useState(false);
  const [deletingJobId, setDeletingJobId] = useState(null);
  const [resettingData, setResettingData] = useState(false);
  const [confirmResetData, setConfirmResetData] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [statsRes, appsRes, jobsRes] = await Promise.all([
        api.get('/applications/stats'),
        api.get('/applications?limit=5'),
        api.get('/jobs/all')
      ]);

      const statsMap = { received: 0, shortlisted: 0, interview: 0, acquired: 0, rejected: 0 };
      statsRes.data.stats.forEach(s => { statsMap[s._id] = s.count; });
      setStats({ ...statsMap, total: statsRes.data.total });
      setRecentApps(appsRes.data.applications.slice(0, 5));
      setJobs(jobsRes.data.jobs);
    } catch (error) {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    { label: 'Received', value: stats.received, color: '#3b82f6', icon: Briefcase },
    { label: 'Shortlisted', value: stats.shortlisted, color: '#f59e0b', icon: Users },
    { label: 'Interview', value: stats.interview, color: '#4f46e5', icon: Clock },
    { label: 'Hired', value: stats.acquired, color: '#10b981', icon: CheckCircle },
    { label: 'Rejected', value: stats.rejected, color: '#ef4444', icon: XCircle },
    { label: 'Total', value: stats.total, color: '#6b7280', icon: TrendingUp },
  ];

  const handleJobInputChange = (e) => {
    const { name, value } = e.target;
    setJobForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleCreateJob = async (e) => {
    e.preventDefault();
    try {
      setSubmittingJob(true);
      await api.post('/jobs', {
        ...jobForm,
        requirements: jobForm.requirements.split('\n').map((item) => item.trim()).filter(Boolean)
      });
      toast.success('Job created successfully');
      setJobModalOpen(false);
      setJobForm({ title: '', department: '', location: '', type: 'Full-time', salary: '', description: '', requirements: '' });
      fetchDashboardData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create job');
    } finally {
      setSubmittingJob(false);
    }
  };

  const handleDeleteJob = async (jobId) => {
    if (!window.confirm('Delete this job posting?')) return;
    try {
      setDeletingJobId(jobId);
      await api.delete(`/jobs/${jobId}`);
      toast.success('Job deleted successfully');
      fetchDashboardData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete job');
    } finally {
      setDeletingJobId(null);
    }
  };

  const handleResetDemoData = async () => {
    try {
      setResettingData(true);
      await api.post('/users/reset-demo-data');
      toast.success('Demo data cleared. Create fresh records from the dashboard and registration pages.');
      fetchDashboardData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to reset demo data');
    } finally {
      setResettingData(false);
      setConfirmResetData(false);
    }
  };

  const inputStyle = {
    width: '100%',
    padding: '12px 14px',
    border: '1.5px solid #e5e7eb',
    borderRadius: '10px',
    fontSize: '14px',
    outline: 'none',
    background: 'white',
    color: '#111827'
  };

  const getStatusBadge = (status) => {
    const colors = {
      received: { bg: '#dbeafe', text: '#1e40af' },
      shortlisted: { bg: '#fef3c7', text: '#92400e' },
      interview: { bg: '#e0e7ff', text: '#3730a3' },
      acquired: { bg: '#d1fae5', text: '#065f46' },
      rejected: { bg: '#fee2e2', text: '#991b1b' }
    };
    const c = colors[status] || colors.received;
    return (
      <span style={{
        padding: '4px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: '600',
        background: c.bg, color: c.text, display: 'inline-block'
      }}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };

  if (loading) return <div style={{ textAlign: 'center', padding: '48px' }}>Loading dashboard...</div>;

  return (
    <div>
      <div style={{
        background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
        color: 'white', padding: '32px', borderRadius: '16px', marginBottom: '24px'
      }}>
        <h1 style={{ fontSize: '28px', fontWeight: '700', marginBottom: '8px' }}>👔 HR Admin Dashboard</h1>
        <p style={{ opacity: 0.9, fontSize: '15px' }}>Manage job postings, review applications, and track candidates</p>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
        gap: '16px',
        marginBottom: '24px'
      }}>
        {statCards.map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.label} style={{
              background: 'white', padding: '20px', borderRadius: '12px',
              boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
              borderLeft: `4px solid ${stat.color}`,
              transition: 'transform 0.2s',
              cursor: 'pointer'
            }} onClick={() => navigate('/hr/applications')}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <span style={{ fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.5px', color: '#6b7280', fontWeight: '600' }}>
                  {stat.label}
                </span>
                <Icon size={20} color={stat.color} />
              </div>
              <div style={{ fontSize: '28px', fontWeight: '700', color: '#111827' }}>{stat.value}</div>
            </div>
          );
        })}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '24px' }}>
        <div style={{ background: 'white', borderRadius: '16px', padding: '24px', boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <h2 style={{ fontSize: '18px', fontWeight: '700', color: '#111827' }}>Recent Applications</h2>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button onClick={() => setConfirmResetData(true)} disabled={resettingData}
                style={{ padding: '8px 12px', border: '1.5px solid #fecaca', borderRadius: '10px', background: '#fef2f2', color: '#b91c1c', fontSize: '13px', fontWeight: '600', cursor: resettingData ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <RotateCcw size={14} /> {resettingData ? 'Resetting...' : 'Reset Data'}
              </button>
              <button onClick={() => navigate('/hr/applications')}
                style={{ padding: '8px 16px', border: '1.5px solid #e5e7eb', borderRadius: '10px', background: 'white', color: '#4b5563', fontSize: '13px', fontWeight: '600', cursor: 'pointer' }}>
                View All
              </button>
            </div>
          </div>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr>
                <th style={{ textAlign: 'left', padding: '12px 16px', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.5px', color: '#6b7280', fontWeight: '600', borderBottom: '2px solid #f3f4f6' }}>Applicant</th>
                <th style={{ textAlign: 'left', padding: '12px 16px', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.5px', color: '#6b7280', fontWeight: '600', borderBottom: '2px solid #f3f4f6' }}>Position</th>
                <th style={{ textAlign: 'left', padding: '12px 16px', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.5px', color: '#6b7280', fontWeight: '600', borderBottom: '2px solid #f3f4f6' }}>Status</th>
                <th style={{ textAlign: 'left', padding: '12px 16px', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.5px', color: '#6b7280', fontWeight: '600', borderBottom: '2px solid #f3f4f6' }}>Applied</th>
              </tr>
            </thead>
            <tbody>
              {recentApps.map((app) => (
                <tr key={app._id} style={{ borderBottom: '1px solid #f3f4f6' }}>
                  <td style={{ padding: '14px 16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <div style={{
                        width: '36px', height: '36px', borderRadius: '50%',
                        background: 'linear-gradient(135deg, #4f46e5, #7c3aed)',
                        color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontWeight: '700', fontSize: '13px'
                      }}>
                        {app.applicant?.name?.split(' ').map(n => n[0]).join('').toUpperCase()}
                      </div>
                      <div>
                        <div style={{ fontWeight: '600', color: '#111827', fontSize: '14px' }}>{app.applicant?.name}</div>
                        <div style={{ fontSize: '12px', color: '#6b7280' }}>{app.applicant?.email}</div>
                      </div>
                    </div>
                  </td>
                  <td style={{ padding: '14px 16px', fontSize: '14px' }}>{app.job?.title}</td>
                  <td style={{ padding: '14px 16px' }}>{getStatusBadge(app.status)}</td>
                  <td style={{ padding: '14px 16px', fontSize: '14px', color: '#6b7280' }}>
                    {new Date(app.createdAt).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div style={{ background: 'white', borderRadius: '16px', padding: '24px', boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <h2 style={{ fontSize: '18px', fontWeight: '700', color: '#111827' }}>Active Jobs</h2>
            <button onClick={() => setJobModalOpen(true)} style={{ padding: '8px 12px', border: 'none', borderRadius: '10px', background: '#4f46e5', color: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Plus size={16} /> Create Job
            </button>
          </div>
          <div>
            {jobs.filter(j => j.status === 'open').slice(0, 6).map((job) => (
              <div key={job._id} style={{
                padding: '16px', border: '1.5px solid #e5e7eb', borderRadius: '12px', marginBottom: '12px',
                transition: 'all 0.2s'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '10px' }}>
                  <div>
                    <div style={{ fontWeight: '600', color: '#111827', fontSize: '14px', marginBottom: '4px' }}>{job.title}</div>
                    <div style={{ fontSize: '12px', color: '#6b7280' }}>{job.department} • {job.location}</div>
                    <div style={{ fontSize: '12px', color: '#4f46e5', marginTop: '6px', fontWeight: '600' }}>{job.salary}</div>
                  </div>
                  <div style={{ display: 'flex', gap: '6px' }}>
                    <button onClick={() => navigate('/hr/applications')} style={{ padding: '6px 8px', border: '1px solid #e5e7eb', borderRadius: '8px', background: 'white', cursor: 'pointer' }}><Eye size={14} /></button>
                    <button onClick={() => handleDeleteJob(job._id)} disabled={deletingJobId === job._id} style={{ padding: '6px 8px', border: '1px solid #fecaca', borderRadius: '8px', background: '#fef2f2', cursor: 'pointer' }}><Trash2 size={14} color="#ef4444" /></button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {confirmResetData && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(15, 23, 42, 0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px', zIndex: 1000 }} onClick={() => setConfirmResetData(false)}>
          <div style={{ background: 'white', borderRadius: '16px', padding: '24px', width: '100%', maxWidth: '440px', boxShadow: '0 20px 50px rgba(0, 0, 0, 0.25)' }} onClick={(e) => e.stopPropagation()}>
            <h3 style={{ margin: '0 0 8px', fontSize: '20px', color: '#111827' }}>Reset demo data?</h3>
            <p style={{ margin: '0 0 20px', color: '#6b7280', lineHeight: 1.5 }}>
              This will remove applicant accounts, jobs, and applications while keeping the HR admin account. Continue?
            </p>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button type="button" onClick={() => setConfirmResetData(false)} style={{ padding: '10px 14px', borderRadius: '10px', border: '1px solid #e5e7eb', background: 'white', cursor: 'pointer' }}>Cancel</button>
              <button type="button" onClick={handleResetDemoData} disabled={resettingData} style={{ padding: '10px 14px', borderRadius: '10px', border: 'none', background: '#b91c1c', color: 'white', cursor: resettingData ? 'not-allowed' : 'pointer' }}>
                {resettingData ? 'Resetting...' : 'Reset Data'}
              </button>
            </div>
          </div>
        </div>
      )}

      {jobModalOpen && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.55)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px', zIndex: 100 }} onClick={() => setJobModalOpen(false)}>
          <div style={{ background: 'white', borderRadius: '20px', padding: '24px', width: '100%', maxWidth: '560px', maxHeight: '90vh', overflowY: 'auto' }} onClick={(e) => e.stopPropagation()}>
            <h3 style={{ fontSize: '20px', fontWeight: '700', color: '#111827', marginBottom: '16px' }}>Create New Job</h3>
            <form onSubmit={handleCreateJob}>
              <div style={{ display: 'grid', gap: '12px' }}>
                <input name="title" value={jobForm.title} onChange={handleJobInputChange} placeholder="Job title" required style={inputStyle} />
                <input name="department" value={jobForm.department} onChange={handleJobInputChange} placeholder="Department" required style={inputStyle} />
                <input name="location" value={jobForm.location} onChange={handleJobInputChange} placeholder="Location" required style={inputStyle} />
                <select name="type" value={jobForm.type} onChange={handleJobInputChange} style={inputStyle}>
                  <option value="Full-time">Full-time</option>
                  <option value="Part-time">Part-time</option>
                  <option value="Contract">Contract</option>
                  <option value="Internship">Internship</option>
                </select>
                <input name="salary" value={jobForm.salary} onChange={handleJobInputChange} placeholder="Salary" style={inputStyle} />
                <textarea name="description" value={jobForm.description} onChange={handleJobInputChange} placeholder="Job description" required rows="4" style={{ ...inputStyle, resize: 'vertical' }} />
                <textarea name="requirements" value={jobForm.requirements} onChange={handleJobInputChange} placeholder="Requirements (one per line)" rows="4" style={{ ...inputStyle, resize: 'vertical' }} />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '18px' }}>
                <button type="button" onClick={() => setJobModalOpen(false)} style={{ padding: '10px 16px', borderRadius: '10px', border: '1px solid #e5e7eb', background: 'white', color: '#4b5563', cursor: 'pointer' }}>Cancel</button>
                <button type="submit" disabled={submittingJob} style={{ padding: '10px 16px', borderRadius: '10px', border: 'none', background: 'linear-gradient(135deg, #4f46e5, #7c3aed)', color: 'white', cursor: submittingJob ? 'not-allowed' : 'pointer', opacity: submittingJob ? 0.7 : 1 }}>
                  {submittingJob ? 'Creating...' : 'Create Job'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default HRDashboard;
