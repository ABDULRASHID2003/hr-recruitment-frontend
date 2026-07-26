import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';
import { Search, MapPin, Briefcase, DollarSign, Building2, CheckCircle } from 'lucide-react';

const Jobs = () => {
  const [jobs, setJobs] = useState([]);
  const [myApplications, setMyApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedJob, setSelectedJob] = useState(null);
  const [applyModal, setApplyModal] = useState(false);
  const [coverLetter, setCoverLetter] = useState('');
  const [cvFile, setCvFile] = useState(null);
  const [applying, setApplying] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [jobsRes, appsRes] = await Promise.all([
        api.get('/jobs'),
        api.get('/applications')
      ]);
      setJobs(jobsRes.data.jobs);
      setMyApplications(appsRes.data.applications);
    } catch (error) {
      toast.error('Failed to load jobs');
    } finally {
      setLoading(false);
    }
  };

  const hasApplied = (jobId) => {
    return myApplications.some(app => app.job?._id === jobId || app.job === jobId);
  };

  const handleApply = async (e) => {
    e.preventDefault();
    if (!cvFile) {
      toast.error('Please upload your CV');
      return;
    }
    setApplying(true);
    try {
      const formData = new FormData();
      formData.append('jobId', selectedJob._id);
      formData.append('coverLetter', coverLetter);
      formData.append('cv', cvFile, cvFile.name);

      await api.post('/applications', formData);
      toast.success('Application submitted successfully!');
      setApplyModal(false);
      setCoverLetter('');
      setCvFile(null);
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to submit application');
    } finally {
      setApplying(false);
    }
  };

  const filteredJobs = jobs.filter(job =>
    job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    job.department.toLowerCase().includes(searchTerm.toLowerCase()) ||
    job.location.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) return <div style={{ textAlign: 'center', padding: '48px' }}>Loading jobs...</div>;

  return (
    <div>
      <div style={{
        background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
        color: 'white', padding: '32px', borderRadius: '16px', marginBottom: '24px'
      }}>
        <h1 style={{ fontSize: '28px', fontWeight: '700', marginBottom: '8px' }}>🔍 Browse Jobs</h1>
        <p style={{ opacity: 0.9, fontSize: '15px' }}>Find your next career opportunity</p>
      </div>

      {/* Search */}
      <div style={{ marginBottom: '24px' }}>
        <div style={{ position: 'relative' }}>
          <Search size={20} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
          <input
            type="text"
            placeholder="Search by title, department, or location..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{
              width: '100%', padding: '14px 16px 14px 48px', border: '1.5px solid #e5e7eb',
              borderRadius: '12px', fontSize: '15px', outline: 'none', background: 'white'
            }}
          />
        </div>
      </div>

      {/* Jobs Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '20px' }}>
        {filteredJobs.map((job) => (
          <div key={job._id} style={{
            background: 'white', borderRadius: '16px', padding: '24px',
            border: '1.5px solid #e5e7eb', transition: 'all 0.2s'
          }} onMouseEnter={e => { e.currentTarget.style.borderColor = '#4f46e5'; e.currentTarget.style.boxShadow = '0 4px 20px rgba(79,70,229,0.1)'; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = '#e5e7eb'; e.currentTarget.style.boxShadow = 'none'; }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
              <h3 style={{ fontSize: '18px', fontWeight: '700', color: '#111827' }}>{job.title}</h3>
              {hasApplied(job._id) && (
                <span style={{
                  padding: '4px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: '600',
                  background: '#d1fae5', color: '#065f46', display: 'flex', alignItems: 'center', gap: '4px'
                }}>
                  <CheckCircle size={14} /> Applied
                </span>
              )}
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', marginBottom: '12px' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '13px', color: '#6b7280' }}>
                <Building2 size={14} /> {job.department}
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '13px', color: '#6b7280' }}>
                <MapPin size={14} /> {job.location}
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '13px', color: '#6b7280' }}>
                <Briefcase size={14} /> {job.type}
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '13px', color: '#6b7280' }}>
                <DollarSign size={14} /> {job.salary}
              </span>
            </div>
            <p style={{ fontSize: '14px', color: '#6b7280', lineHeight: '1.6', marginBottom: '16px' }}>
              {job.description.length > 150 ? job.description.substring(0, 150) + '...' : job.description}
            </p>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '12px', color: '#9ca3af' }}>
                Posted {new Date(job.createdAt).toLocaleDateString()}
              </span>
              {hasApplied(job._id) ? (
                <button disabled style={{
                  padding: '10px 20px', borderRadius: '10px', border: '1.5px solid #d1d5db',
                  background: '#f3f4f6', color: '#9ca3af', fontSize: '14px', fontWeight: '600', cursor: 'not-allowed'
                }}>
                  Already Applied
                </button>
              ) : (
                <button onClick={() => { setSelectedJob(job); setApplyModal(true); }}
                  style={{
                    padding: '10px 20px', borderRadius: '10px', border: 'none',
                    background: 'linear-gradient(135deg, #4f46e5, #7c3aed)', color: 'white',
                    fontSize: '14px', fontWeight: '600', cursor: 'pointer'
                  }}>
                  Apply Now →
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Apply Modal */}
      {applyModal && selectedJob && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center',
          zIndex: 100, padding: '20px'
        }} onClick={() => setApplyModal(false)}>
          <div style={{
            background: 'white', borderRadius: '20px', padding: '32px', width: '100%', maxWidth: '500px',
            maxHeight: '90vh', overflowY: 'auto'
          }} onClick={e => e.stopPropagation()}>
            <h2 style={{ fontSize: '20px', fontWeight: '700', color: '#111827', marginBottom: '20px' }}>
              🚀 Apply for {selectedJob.title}
            </h2>
            <div style={{ background: '#f9fafb', borderRadius: '10px', padding: '14px', marginBottom: '20px', border: '1px solid #e5e7eb' }}>
              <div style={{ fontWeight: '700', color: '#111827', marginBottom: '4px' }}>{selectedJob.title}</div>
              <div style={{ fontSize: '13px', color: '#6b7280' }}>{selectedJob.department} • {selectedJob.location} • {selectedJob.type}</div>
            </div>
            <form onSubmit={handleApply}>
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#4b5563', marginBottom: '6px' }}>Full Name</label>
                <input type="text" value={user?.name} readOnly style={{
                  width: '100%', padding: '12px 16px', border: '1.5px solid #e5e7eb', borderRadius: '12px',
                  fontSize: '14px', background: '#f3f4f6', color: '#6b7280'
                }} />
              </div>
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#4b5563', marginBottom: '6px' }}>Email</label>
                <input type="email" value={user?.email} readOnly style={{
                  width: '100%', padding: '12px 16px', border: '1.5px solid #e5e7eb', borderRadius: '12px',
                  fontSize: '14px', background: '#f3f4f6', color: '#6b7280'
                }} />
              </div>
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#4b5563', marginBottom: '6px' }}>Cover Letter</label>
                <textarea
                  value={coverLetter}
                  onChange={(e) => setCoverLetter(e.target.value)}
                  placeholder="Why are you a great fit for this role?"
                  style={{
                    width: '100%', padding: '12px 16px', border: '1.5px solid #e5e7eb', borderRadius: '12px',
                    fontSize: '14px', minHeight: '100px', resize: 'vertical', outline: 'none', fontFamily: 'inherit'
                  }}
                />
              </div>
              <div style={{ marginBottom: '24px' }}>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#4b5563', marginBottom: '6px' }}>Upload CV (PDF/DOC)</label>
                <div
                  onClick={() => document.getElementById('cv-input').click()}
                  style={{
                    border: `2px dashed ${cvFile ? '#10b981' : '#d1d5db'}`, borderRadius: '12px', padding: '24px',
                    textAlign: 'center', cursor: 'pointer', background: cvFile ? '#ecfdf5' : 'white',
                    transition: 'all 0.2s'
                  }}
                >
                  <div style={{ fontSize: '32px', marginBottom: '8px' }}>📄</div>
                  <div style={{ fontSize: '14px', color: '#6b7280' }}>
                    {cvFile ? `✓ ${cvFile.name}` : 'Click to upload your CV'}
                  </div>
                </div>
                <input
                  id="cv-input"
                  type="file"
                  accept=".pdf,.doc,.docx"
                  style={{ display: 'none' }}
                  onChange={(e) => setCvFile(e.target.files[0])}
                />
              </div>
              <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                <button type="button" onClick={() => setApplyModal(false)} style={{
                  padding: '10px 20px', border: '1.5px solid #e5e7eb', borderRadius: '10px',
                  background: 'white', color: '#4b5563', fontSize: '14px', fontWeight: '600', cursor: 'pointer'
                }}>
                  Cancel
                </button>
                <button type="submit" disabled={applying} style={{
                  padding: '10px 20px', border: 'none', borderRadius: '10px',
                  background: 'linear-gradient(135deg, #4f46e5, #7c3aed)', color: 'white',
                  fontSize: '14px', fontWeight: '600', cursor: applying ? 'not-allowed' : 'pointer', opacity: applying ? 0.7 : 1
                }}>
                  {applying ? 'Submitting...' : 'Submit Application'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Jobs;
