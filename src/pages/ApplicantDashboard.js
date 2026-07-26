import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import api from '../utils/api';
import { toast } from 'react-toastify';
import { Search, MapPin, Briefcase, DollarSign, Building2, CheckCircle, ClipboardList } from 'lucide-react';

const ApplicantDashboard = () => {
  const location = useLocation();
  const [jobs, setJobs] = useState([]);
  const [myApplications, setMyApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState('jobs');
  const [selectedJob, setSelectedJob] = useState(null);
  const [applyModal, setApplyModal] = useState(false);
  const [coverLetter, setCoverLetter] = useState('');
  const [cvFile, setCvFile] = useState(null);
  const [applying, setApplying] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    if (location.pathname.includes('/applicant/my-applications')) {
      setActiveTab('applications');
    } else {
      setActiveTab('jobs');
    }
  }, [location.pathname]);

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
      toast.error('Failed to load data');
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
      setActiveTab('applications');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to submit application');
    } finally {
      setApplying(false);
    }
  };

  const stages = ['received', 'shortlisted', 'interview', 'acquired'];
  const stageLabels = { received: 'Received', shortlisted: 'Shortlisted', interview: 'Interview', acquired: 'Hired', rejected: 'Rejected' };

  const getStatusColor = (status) => {
    const colors = {
      received: { bg: '#dbeafe', text: '#1e40af' },
      shortlisted: { bg: '#fef3c7', text: '#92400e' },
      interview: { bg: '#e0e7ff', text: '#3730a3' },
      acquired: { bg: '#d1fae5', text: '#065f46' },
      rejected: { bg: '#fee2e2', text: '#991b1b' }
    };
    return colors[status] || colors.received;
  };

  const filteredJobs = jobs.filter(job =>
    job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    job.department.toLowerCase().includes(searchTerm.toLowerCase()) ||
    job.location.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) return <div style={{ textAlign: 'center', padding: '48px' }}>Loading...</div>;

  return (
    <div>
      {/* Header */}
      <div style={{
        background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
        color: 'white', padding: '32px', borderRadius: '16px', marginBottom: '24px'
      }}>
        <h1 style={{ fontSize: '28px', fontWeight: '700', marginBottom: '8px' }}>👤 My Career Portal</h1>
        <p style={{ opacity: 0.9, fontSize: '15px' }}>Browse jobs, apply with your CV, and track your application status</p>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '4px', marginBottom: '24px', borderBottom: '2px solid #e5e7eb' }}>
        <button onClick={() => setActiveTab('jobs')} style={{
          padding: '12px 24px', border: 'none', background: 'none', fontSize: '15px', fontWeight: '600',
          color: activeTab === 'jobs' ? '#4f46e5' : '#6b7280', cursor: 'pointer',
          borderBottom: activeTab === 'jobs' ? '2px solid #4f46e5' : '2px solid transparent',
          marginBottom: '-2px'
        }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Search size={18} /> Browse Jobs
          </span>
        </button>
        <button onClick={() => setActiveTab('applications')} style={{
          padding: '12px 24px', border: 'none', background: 'none', fontSize: '15px', fontWeight: '600',
          color: activeTab === 'applications' ? '#4f46e5' : '#6b7280', cursor: 'pointer',
          borderBottom: activeTab === 'applications' ? '2px solid #4f46e5' : '2px solid transparent',
          marginBottom: '-2px'
        }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <ClipboardList size={18} /> My Applications ({myApplications.length})
          </span>
        </button>
      </div>

      {/* Browse Jobs Tab */}
      {activeTab === 'jobs' && (
        <div>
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

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '20px' }}>
            {filteredJobs.map((job) => (
              <div key={job._id} style={{
                background: 'white', borderRadius: '16px', padding: '24px',
                border: '1.5px solid #e5e7eb', transition: 'all 0.2s'
              }}>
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
        </div>
      )}

      {/* My Applications Tab */}
      {activeTab === 'applications' && (
        <div>
          {myApplications.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '64px 20px', color: '#6b7280' }}>
              <div style={{ fontSize: '64px', marginBottom: '16px' }}>📭</div>
              <div style={{ fontSize: '20px', fontWeight: '700', marginBottom: '8px', color: '#111827' }}>No applications yet</div>
              <div>Browse jobs and apply to track your progress here.</div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {myApplications.map((app) => {
                const stageIndex = stages.indexOf(app.status);
                const isRejected = app.status === 'rejected';
                const stageList = isRejected ? [...stages, 'rejected'] : stages;

                return (
                  <div key={app._id} style={{
                    background: 'white', borderRadius: '16px', padding: '24px',
                    boxShadow: '0 1px 3px rgba(0,0,0,0.08)', border: '1.5px solid #e5e7eb'
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px' }}>
                      <div>
                        <h3 style={{ fontSize: '20px', fontWeight: '700', color: '#111827', marginBottom: '4px' }}>
                          {app.job?.title}
                        </h3>
                        <p style={{ fontSize: '14px', color: '#6b7280' }}>Moonshot AI • {app.job?.type}</p>
                      </div>
                      <span style={{
                        padding: '6px 16px', borderRadius: '20px', fontSize: '13px', fontWeight: '600',
                        background: getStatusColor(app.status).bg, color: getStatusColor(app.status).text
                      }}>
                        {stageLabels[app.status]}
                      </span>
                    </div>

                    {/* Stage Progress */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', margin: '24px 0', justifyContent: 'center' }}>
                      {stageList.map((s, i) => {
                        const isCompleted = i < stageIndex || (isRejected && s !== 'rejected');
                        const isCurrent = s === app.status;
                        const label = stageLabels[s];
                        return (
                          <React.Fragment key={s}>
                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px' }}>
                              <div style={{
                                width: '44px', height: '44px', borderRadius: '50%',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                fontWeight: '700', fontSize: '16px',
                                background: isCompleted ? '#10b981' : isCurrent ? '#4f46e5' : '#e5e7eb',
                                color: isCompleted || isCurrent ? 'white' : '#6b7280',
                                boxShadow: isCurrent ? '0 0 0 4px rgba(79,70,229,0.2)' : 'none'
                              }}>
                                {isCompleted ? '✓' : i + 1}
                              </div>
                              <span style={{
                                fontSize: '11px', fontWeight: '600',
                                color: isCompleted ? '#10b981' : isCurrent ? '#4f46e5' : '#6b7280',
                                textAlign: 'center', maxWidth: '80px'
                              }}>
                                {label}
                              </span>
                            </div>
                            {i < stageList.length - 1 && (
                              <div style={{
                                flex: 1, height: '3px', background: i < stageIndex ? '#10b981' : '#e5e7eb',
                                borderRadius: '2px', maxWidth: '50px'
                              }} />
                            )}
                          </React.Fragment>
                        );
                      })}
                    </div>

                    {/* Interview Details */}
                    {app.status === 'interview' && app.interviewDate && (
                      <div style={{ background: '#e0e7ff', borderRadius: '12px', padding: '16px', marginTop: '16px' }}>
                        <div style={{ fontWeight: '700', fontSize: '15px', color: '#4f46e5', marginBottom: '10px' }}>
                          📅 Upcoming Interview
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', color: '#374151', marginBottom: '6px' }}>
                          <MapPin size={16} />
                          {new Date(app.interviewDate).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })} at {app.interviewTime}
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', color: '#374151' }}>
                          <Briefcase size={16} />
                          {app.interviewType}
                        </div>
                      </div>
                    )}

                    {/* Timeline */}
                    <div style={{ marginTop: '24px' }}>
                      <h4 style={{ fontWeight: '700', fontSize: '15px', marginBottom: '16px', color: '#111827' }}>
                        📋 Application Timeline
                      </h4>
                      <div style={{ position: 'relative', paddingLeft: '28px' }}>
                        <div style={{ position: 'absolute', left: '8px', top: '4px', bottom: '4px', width: '2px', background: '#e5e7eb' }} />
                        {app.history.map((h, idx) => (
                          <div key={idx} style={{ position: 'relative', marginBottom: '20px' }}>
                            <div style={{
                              position: 'absolute', left: '-24px', top: '4px',
                              width: '10px', height: '10px', borderRadius: '50%',
                              background: h.stage !== app.status ? '#10b981' : '#4f46e5',
                              border: '2px solid white'
                            }} />
                            <div style={{ fontSize: '12px', color: '#6b7280', marginBottom: '2px' }}>
                              {new Date(h.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                            </div>
                            <div style={{ fontWeight: '600', color: '#111827', fontSize: '14px' }}>
                              {stageLabels[h.stage] || 'Rejected'}
                            </div>
                            <div style={{ fontSize: '13px', color: '#6b7280', marginTop: '2px' }}>
                              {h.note}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* CV Link */}
                    <div style={{ marginTop: '16px', display: 'flex', gap: '8px' }}>
                      <a
                        href={`http://localhost:5000/uploads/cvs/${app.cv}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{
                          display: 'inline-flex', alignItems: 'center', gap: '6px',
                          padding: '8px 16px', background: '#e0e7ff', color: '#4f46e5',
                          borderRadius: '8px', fontSize: '13px', fontWeight: '600',
                          textDecoration: 'none', cursor: 'pointer'
                        }}
                      >
                        📄 View My CV
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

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

export default ApplicantDashboard;