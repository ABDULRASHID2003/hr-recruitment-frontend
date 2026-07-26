import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import { toast } from 'react-toastify';
import { Search, ChevronRight, FileText, Eye, Calendar, Clock } from 'lucide-react';

const Applications = () => {
  const [applications, setApplications] = useState([]);
  const [stats, setStats] = useState({ received: 0, shortlisted: 0, interview: 0, acquired: 0, rejected: 0, total: 0 });
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filter, setFilter] = useState('all');
  const [selectedApp, setSelectedApp] = useState(null);
  const [detailModal, setDetailModal] = useState(false);
  const [updateModal, setUpdateModal] = useState(false);
  const [updateData, setUpdateData] = useState({ status: '', note: '', interviewDate: '', interviewTime: '', interviewType: 'Technical (Video)' });

  const stages = ['received', 'shortlisted', 'interview', 'acquired'];
  const stageLabels = { received: 'Received', shortlisted: 'Shortlisted', interview: 'Interview', acquired: 'Hired', rejected: 'Rejected' };

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [appsRes, statsRes] = await Promise.all([
        api.get('/applications'),
        api.get('/applications/stats')
      ]);
      setApplications(appsRes.data.applications);
      const statsMap = { received: 0, shortlisted: 0, interview: 0, acquired: 0, rejected: 0 };
      statsRes.data.stats.forEach(s => { statsMap[s._id] = s.count; });
      setStats({ ...statsMap, total: statsRes.data.total });
    } catch (error) {
      toast.error('Failed to load applications');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (e) => {
    e.preventDefault();
    try {
      await api.put(`/applications/${selectedApp._id}/status`, {
        status: updateData.status,
        note: updateData.note,
        interviewDate: updateData.interviewDate,
        interviewTime: updateData.interviewTime,
        interviewType: updateData.interviewType
      });
      toast.success(`Status updated to ${stageLabels[updateData.status]}`);
      setUpdateModal(false);
      setSelectedApp(null);
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Update failed');
    }
  };

  const openUpdate = (app, nextStage) => {
    setSelectedApp(app);
    setUpdateData({
      status: nextStage,
      note: '',
      interviewDate: '',
      interviewTime: '',
      interviewType: 'Technical (Video)'
    });
    setUpdateModal(true);
  };

  const getNextStage = (current) => {
    const idx = stages.indexOf(current);
    return idx >= 0 && idx < stages.length - 1 ? stages[idx + 1] : null;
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
        {stageLabels[status]}
      </span>
    );
  };

  const filteredApps = applications.filter(app => {
    const matchesSearch = !searchTerm ||
      app.applicant?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      app.applicant?.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      app.job?.title?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filter === 'all' || app.status === filter;
    return matchesSearch && matchesFilter;
  });

  if (loading) return <div style={{ textAlign: 'center', padding: '48px' }}>Loading applications...</div>;

  return (
    <div>
      <div style={{
        background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
        color: 'white', padding: '32px', borderRadius: '16px', marginBottom: '24px'
      }}>
        <h1 style={{ fontSize: '28px', fontWeight: '700', marginBottom: '8px' }}>📝 All Applications</h1>
        <p style={{ opacity: 0.9, fontSize: '15px' }}>Review and manage candidate applications</p>
      </div>

      {/* Stats */}
      <div style={{
        display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
        gap: '16px', marginBottom: '24px'
      }}>
        {[
          { label: 'Received', value: stats.received, color: '#3b82f6' },
          { label: 'Shortlisted', value: stats.shortlisted, color: '#f59e0b' },
          { label: 'Interview', value: stats.interview, color: '#4f46e5' },
          { label: 'Hired', value: stats.acquired, color: '#10b981' },
          { label: 'Rejected', value: stats.rejected, color: '#ef4444' },
          { label: 'Total', value: stats.total, color: '#6b7280' },
        ].map(stat => (
          <div key={stat.label} style={{
            background: 'white', padding: '16px', borderRadius: '12px',
            boxShadow: '0 1px 3px rgba(0,0,0,0.08)', borderLeft: `4px solid ${stat.color}`
          }}>
            <div style={{ fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.5px', color: '#6b7280', fontWeight: '600', marginBottom: '6px' }}>
              {stat.label}
            </div>
            <div style={{ fontSize: '24px', fontWeight: '700', color: '#111827' }}>{stat.value}</div>
          </div>
        ))}
      </div>

      {/* Filters & Search */}
      <div style={{ background: 'white', borderRadius: '16px', padding: '24px', marginBottom: '24px', boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
        <div style={{ display: 'flex', gap: '10px', marginBottom: '16px', flexWrap: 'wrap' }}>
          {['all', 'received', 'shortlisted', 'interview', 'acquired', 'rejected'].map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              style={{
                padding: '6px 16px', borderRadius: '20px', fontSize: '13px', fontWeight: '600',
                cursor: 'pointer', border: '1.5px solid #e5e7eb', background: filter === f ? '#4f46e5' : 'white',
                color: filter === f ? 'white' : '#6b7280', transition: 'all 0.2s'
              }}
            >
              {f === 'all' ? 'All' : stageLabels[f]}
            </button>
          ))}
        </div>
        <div style={{ position: 'relative' }}>
          <Search size={18} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
          <input
            type="text"
            placeholder="Search by name, email, or position..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{
              width: '100%', padding: '12px 16px 12px 44px', border: '1.5px solid #e5e7eb',
              borderRadius: '10px', fontSize: '14px', outline: 'none'
            }}
          />
        </div>
      </div>

      {/* Applications Table */}
      <div style={{ background: 'white', borderRadius: '16px', padding: '24px', boxShadow: '0 1px 3px rgba(0,0,0,0.08)', overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr>
              <th style={{ textAlign: 'left', padding: '12px 16px', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.5px', color: '#6b7280', fontWeight: '600', borderBottom: '2px solid #f3f4f6' }}>Applicant</th>
              <th style={{ textAlign: 'left', padding: '12px 16px', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.5px', color: '#6b7280', fontWeight: '600', borderBottom: '2px solid #f3f4f6' }}>Position</th>
              <th style={{ textAlign: 'left', padding: '12px 16px', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.5px', color: '#6b7280', fontWeight: '600', borderBottom: '2px solid #f3f4f6' }}>Status</th>
              <th style={{ textAlign: 'left', padding: '12px 16px', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.5px', color: '#6b7280', fontWeight: '600', borderBottom: '2px solid #f3f4f6' }}>CV</th>
              <th style={{ textAlign: 'left', padding: '12px 16px', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.5px', color: '#6b7280', fontWeight: '600', borderBottom: '2px solid #f3f4f6' }}>Progress</th>
              <th style={{ textAlign: 'left', padding: '12px 16px', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.5px', color: '#6b7280', fontWeight: '600', borderBottom: '2px solid #f3f4f6' }}>Applied</th>
              <th style={{ textAlign: 'left', padding: '12px 16px', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.5px', color: '#6b7280', fontWeight: '600', borderBottom: '2px solid #f3f4f6' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredApps.map((app) => {
              const initials = app.applicant?.name?.split(' ').map(n => n[0]).join('').toUpperCase() || '?';
              const stageIndex = stages.indexOf(app.status);
              const nextStage = getNextStage(app.status);

              return (
                <tr key={app._id} style={{ borderBottom: '1px solid #f3f4f6' }}>
                  <td style={{ padding: '14px 16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <div style={{
                        width: '40px', height: '40px', borderRadius: '50%',
                        background: 'linear-gradient(135deg, #4f46e5, #7c3aed)',
                        color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontWeight: '700', fontSize: '14px'
                      }}>{initials}</div>
                      <div>
                        <div style={{ fontWeight: '600', color: '#111827', fontSize: '14px' }}>{app.applicant?.name}</div>
                        <div style={{ fontSize: '12px', color: '#6b7280' }}>{app.applicant?.email}</div>
                      </div>
                    </div>
                  </td>
                  <td style={{ padding: '14px 16px', fontSize: '14px' }}>{app.job?.title}</td>
                  <td style={{ padding: '14px 16px' }}>{getStatusBadge(app.status)}</td>
                  <td style={{ padding: '14px 16px' }}>
                    <a
                      href={`http://localhost:5000/uploads/cvs/${app.cv}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{
                        display: 'inline-flex', alignItems: 'center', gap: '4px',
                        padding: '6px 12px', background: '#e0e7ff', color: '#4f46e5',
                        borderRadius: '8px', fontSize: '12px', fontWeight: '600', textDecoration: 'none'
                      }}
                    >
                      <FileText size={14} /> {app.cv}
                    </a>
                  </td>
                  <td style={{ padding: '14px 16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      {stages.map((s, i) => (
                        <React.Fragment key={s}>
                          <div style={{
                            width: '10px', height: '10px', borderRadius: '50%',
                            background: i < stageIndex ? '#10b981' : i === stageIndex && app.status !== 'rejected' ? '#4f46e5' : '#e5e7eb',
                            boxShadow: i === stageIndex && app.status !== 'rejected' ? '0 0 0 3px rgba(79,70,229,0.2)' : 'none'
                          }} />
                          {i < stages.length - 1 && (
                            <div style={{ flex: 1, height: '2px', background: i < stageIndex ? '#10b981' : '#e5e7eb', maxWidth: '24px' }} />
                          )}
                        </React.Fragment>
                      ))}
                    </div>
                  </td>
                  <td style={{ padding: '14px 16px', fontSize: '14px', color: '#6b7280' }}>
                    {new Date(app.createdAt).toLocaleDateString()}
                  </td>
                  <td style={{ padding: '14px 16px' }}>
                    <div style={{ display: 'flex', gap: '6px' }}>
                      {nextStage && (
                        <button
                          onClick={() => openUpdate(app, nextStage)}
                          style={{
                            padding: '6px 14px', borderRadius: '8px', border: 'none',
                            background: '#10b981', color: 'white', fontSize: '12px', fontWeight: '600', cursor: 'pointer',
                            display: 'flex', alignItems: 'center', gap: '4px'
                          }}
                        >
                          {nextStage === 'shortlisted' ? 'Shortlist' : nextStage === 'interview' ? 'Interview' : 'Hire'}
                          <ChevronRight size={14} />
                        </button>
                      )}
                      <button
                        onClick={() => { setSelectedApp(app); setDetailModal(true); }}
                        style={{
                          padding: '6px 14px', borderRadius: '8px', border: '1.5px solid #e5e7eb',
                          background: 'white', color: '#4b5563', fontSize: '12px', fontWeight: '600', cursor: 'pointer',
                          display: 'flex', alignItems: 'center', gap: '4px'
                        }}
                      >
                        <Eye size={14} /> View
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {filteredApps.length === 0 && (
          <div style={{ textAlign: 'center', padding: '48px', color: '#6b7280' }}>
            No applications found matching your criteria.
          </div>
        )}
      </div>

      {/* Detail Modal */}
      {detailModal && selectedApp && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center',
          zIndex: 100, padding: '20px'
        }} onClick={() => setDetailModal(false)}>
          <div style={{
            background: 'white', borderRadius: '20px', padding: '32px', width: '100%', maxWidth: '600px',
            maxHeight: '90vh', overflowY: 'auto'
          }} onClick={e => e.stopPropagation()}>
            <h2 style={{ fontSize: '20px', fontWeight: '700', color: '#111827', marginBottom: '20px' }}>
              Application Details
            </h2>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '20px' }}>
              <div style={{
                width: '56px', height: '56px', borderRadius: '50%',
                background: 'linear-gradient(135deg, #4f46e5, #7c3aed)',
                color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontWeight: '700', fontSize: '20px'
              }}>
                {selectedApp.applicant?.name?.split(' ').map(n => n[0]).join('').toUpperCase()}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: '20px', fontWeight: '700', color: '#111827' }}>{selectedApp.applicant?.name}</div>
                <div style={{ color: '#6b7280', fontSize: '14px' }}>{selectedApp.applicant?.email}</div>
              </div>
              {getStatusBadge(selectedApp.status)}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '20px' }}>
              <div><div style={{ fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.5px', color: '#6b7280', fontWeight: '600', marginBottom: '4px' }}>Position</div><div style={{ fontWeight: '600' }}>{selectedApp.job?.title}</div></div>
              <div><div style={{ fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.5px', color: '#6b7280', fontWeight: '600', marginBottom: '4px' }}>Applied</div><div style={{ fontWeight: '600' }}>{new Date(selectedApp.createdAt).toLocaleDateString()}</div></div>
            </div>
            {selectedApp.interviewDate && (
              <div style={{ background: '#e0e7ff', borderRadius: '10px', padding: '14px', margin: '16px 0' }}>
                <div style={{ fontWeight: '700', color: '#4f46e5', marginBottom: '8px' }}>📅 Interview Details</div>
                <div style={{ fontSize: '13px', color: '#374151' }}>Date: {new Date(selectedApp.interviewDate).toLocaleDateString()} at {selectedApp.interviewTime}</div>
                <div style={{ fontSize: '13px', color: '#374151' }}>Type: {selectedApp.interviewType}</div>
              </div>
            )}
            <div style={{ marginTop: '20px' }}>
              <h4 style={{ fontWeight: '700', fontSize: '14px', marginBottom: '12px', color: '#111827' }}>📋 Timeline</h4>
              <div style={{ position: 'relative', paddingLeft: '28px' }}>
                <div style={{ position: 'absolute', left: '8px', top: '4px', bottom: '4px', width: '2px', background: '#e5e7eb' }} />
                {selectedApp.history.map((h, idx) => (
                  <div key={idx} style={{ position: 'relative', marginBottom: '16px' }}>
                    <div style={{ position: 'absolute', left: '-24px', top: '4px', width: '10px', height: '10px', borderRadius: '50%', background: h.stage !== selectedApp.status ? '#10b981' : '#4f46e5', border: '2px solid white' }} />
                    <div style={{ fontSize: '12px', color: '#6b7280' }}>{new Date(h.date).toLocaleDateString()}</div>
                    <div style={{ fontWeight: '600', color: '#111827', fontSize: '14px' }}>{stageLabels[h.stage] || 'Rejected'}</div>
                    <div style={{ fontSize: '13px', color: '#6b7280', marginTop: '2px' }}>{h.note}</div>
                  </div>
                ))}
              </div>
            </div>
            <div style={{ marginTop: '16px' }}>
              <h4 style={{ fontWeight: '700', fontSize: '14px', marginBottom: '8px', color: '#111827' }}>📝 Notes</h4>
              <div style={{ background: '#f9fafb', borderRadius: '8px', padding: '12px', fontSize: '13px', color: '#4b5563', border: '1px solid #e5e7eb' }}>
                {selectedApp.notes || 'No notes added.'}
              </div>
            </div>
            <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '24px' }}>
              <button onClick={() => setDetailModal(false)} style={{
                padding: '10px 20px', border: '1.5px solid #e5e7eb', borderRadius: '10px',
                background: 'white', color: '#4b5563', fontSize: '14px', fontWeight: '600', cursor: 'pointer'
              }}>Close</button>
            </div>
          </div>
        </div>
      )}

      {/* Update Status Modal */}
      {updateModal && selectedApp && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center',
          zIndex: 100, padding: '20px'
        }} onClick={() => setUpdateModal(false)}>
          <div style={{
            background: 'white', borderRadius: '20px', padding: '32px', width: '100%', maxWidth: '500px'
          }} onClick={e => e.stopPropagation()}>
            <h2 style={{ fontSize: '20px', fontWeight: '700', color: '#111827', marginBottom: '20px' }}>
              🔄 Update Status: {selectedApp.applicant?.name}
            </h2>
            <form onSubmit={handleUpdateStatus}>
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#4b5563', marginBottom: '6px' }}>New Status</label>
                <div style={{
                  padding: '12px 16px', border: '1.5px solid #e5e7eb', borderRadius: '12px',
                  background: '#f3f4f6', color: '#111827', fontWeight: '600'
                }}>
                  {stageLabels[updateData.status]}
                </div>
              </div>

              {updateData.status === 'interview' && (
                <>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '16px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#4b5563', marginBottom: '6px' }}>Interview Date</label>
                      <input
                        type="date"
                        value={updateData.interviewDate}
                        onChange={(e) => setUpdateData({ ...updateData, interviewDate: e.target.value })}
                        required
                        style={{ width: '100%', padding: '10px 14px', border: '1.5px solid #e5e7eb', borderRadius: '10px', fontSize: '14px', outline: 'none' }}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#4b5563', marginBottom: '6px' }}>Interview Time</label>
                      <input
                        type="time"
                        value={updateData.interviewTime}
                        onChange={(e) => setUpdateData({ ...updateData, interviewTime: e.target.value })}
                        required
                        style={{ width: '100%', padding: '10px 14px', border: '1.5px solid #e5e7eb', borderRadius: '10px', fontSize: '14px', outline: 'none' }}
                      />
                    </div>
                  </div>
                  <div style={{ marginBottom: '16px' }}>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#4b5563', marginBottom: '6px' }}>Interview Type</label>
                    <select
                      value={updateData.interviewType}
                      onChange={(e) => setUpdateData({ ...updateData, interviewType: e.target.value })}
                      style={{ width: '100%', padding: '10px 14px', border: '1.5px solid #e5e7eb', borderRadius: '10px', fontSize: '14px', outline: 'none' }}
                    >
                      <option>Technical (Video)</option>
                      <option>System Design (In-person)</option>
                      <option>Behavioral (Video)</option>
                      <option>Culture Fit (In-person)</option>
                    </select>
                  </div>
                </>
              )}

              <div style={{ marginBottom: '24px' }}>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#4b5563', marginBottom: '6px' }}>Notes / Reason</label>
                <textarea
                  value={updateData.note}
                  onChange={(e) => setUpdateData({ ...updateData, note: e.target.value })}
                  placeholder="Add notes for this status change..."
                  style={{ width: '100%', padding: '10px 14px', border: '1.5px solid #e5e7eb', borderRadius: '10px', fontSize: '14px', minHeight: '80px', resize: 'vertical', outline: 'none', fontFamily: 'inherit' }}
                />
              </div>

              <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                <button type="button" onClick={() => setUpdateModal(false)} style={{
                  padding: '10px 20px', border: '1.5px solid #e5e7eb', borderRadius: '10px',
                  background: 'white', color: '#4b5563', fontSize: '14px', fontWeight: '600', cursor: 'pointer'
                }}>Cancel</button>
                <button type="submit" style={{
                  padding: '10px 20px', border: 'none', borderRadius: '10px',
                  background: 'linear-gradient(135deg, #4f46e5, #7c3aed)', color: 'white',
                  fontSize: '14px', fontWeight: '600', cursor: 'pointer'
                }}>
                  {updateData.status === 'acquired' ? '✅ Confirm Hire' : 'Update Status'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Applications;
