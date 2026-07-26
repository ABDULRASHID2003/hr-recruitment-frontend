import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import { toast } from 'react-toastify';
import { Eye, ChevronRight } from 'lucide-react';

const Pipeline = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedApp, setSelectedApp] = useState(null);
  const [detailModal, setDetailModal] = useState(false);
  const [updateModal, setUpdateModal] = useState(false);
  const [updateData, setUpdateData] = useState({ status: '', note: '', interviewDate: '', interviewTime: '', interviewType: 'Technical (Video)' });

  const columns = ['received', 'shortlisted', 'interview', 'acquired', 'rejected'];
  const stageLabels = { received: 'Received', shortlisted: 'Shortlisted', interview: 'Interview', acquired: 'Hired', rejected: 'Rejected' };
  const stages = ['received', 'shortlisted', 'interview', 'acquired'];

  useEffect(() => {
    fetchApplications();
  }, []);

  const fetchApplications = async () => {
    try {
      setLoading(true);
      const res = await api.get('/applications');
      setApplications(res.data.applications);
    } catch (error) {
      toast.error('Failed to load pipeline');
    } finally {
      setLoading(false);
    }
  };

  const getColumnColor = (status) => {
    const colors = {
      received: '#3b82f6',
      shortlisted: '#f59e0b',
      interview: '#4f46e5',
      acquired: '#10b981',
      rejected: '#ef4444'
    };
    return colors[status] || '#6b7280';
  };

  const getNextStage = (current) => {
    const idx = stages.indexOf(current);
    return idx >= 0 && idx < stages.length - 1 ? stages[idx + 1] : null;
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
      toast.success('Status updated!');
      setUpdateModal(false);
      setSelectedApp(null);
      fetchApplications();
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

  if (loading) return <div style={{ textAlign: 'center', padding: '48px' }}>Loading pipeline...</div>;

  return (
    <div>
      <div style={{
        background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
        color: 'white', padding: '32px', borderRadius: '16px', marginBottom: '24px'
      }}>
        <h1 style={{ fontSize: '28px', fontWeight: '700', marginBottom: '8px' }}>📊 Application Progress Pipeline</h1>
        <p style={{ opacity: 0.9, fontSize: '15px' }}>Track each application through the hiring stages from first review to decision.</p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div style={{
          display: 'flex', flexWrap: 'wrap', gap: '10px',
          background: '#f8fafc', borderRadius: '16px', padding: '16px',
          border: '1px solid #e5e7eb'
        }}>
          {columns.map((status, index) => {
            const apps = applications.filter(a => a.status === status);
            return (
              <div key={status} style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: '1 1 140px' }}>
                <div style={{
                  width: '30px', height: '30px', borderRadius: '50%',
                  background: getColumnColor(status), color: 'white',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '12px', fontWeight: '700'
                }}>{index + 1}</div>
                <div>
                  <div style={{ fontSize: '12px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px', color: getColumnColor(status) }}>
                    {stageLabels[status]}
                  </div>
                  <div style={{ fontSize: '12px', color: '#6b7280' }}>
                    {apps.length} candidate{apps.length === 1 ? '' : 's'}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
          gap: '16px'
        }}>
          {columns.map(status => {
            const apps = applications.filter(a => a.status === status);
            return (
              <div key={status} style={{
                background: '#f8fafc', borderRadius: '16px', padding: '16px', minHeight: '320px', border: '1px solid #e5e7eb'
              }}>
                <div style={{
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                  marginBottom: '16px', paddingBottom: '12px', borderBottom: `2px solid ${getColumnColor(status)}20`
                }}>
                  <span style={{
                    fontWeight: '700', fontSize: '14px', textTransform: 'uppercase', letterSpacing: '0.5px',
                    color: getColumnColor(status)
                  }}>
                    {stageLabels[status]}
                  </span>
                  <span style={{
                    background: 'white', padding: '2px 10px', borderRadius: '12px',
                    fontSize: '12px', fontWeight: '700', color: '#374151'
                  }}>
                    {apps.length}
                  </span>
                </div>

                <div>
                  {apps.length === 0 ? (
                    <div style={{
                      padding: '18px', borderRadius: '10px', background: 'white',
                      color: '#6b7280', fontSize: '13px', textAlign: 'center', border: '1px dashed #d1d5db'
                    }}>
                      No applications in this stage yet.
                    </div>
                  ) : apps.map(app => {
                    const initials = app.applicant?.name?.split(' ').map(n => n[0]).join('').toUpperCase() || '?';
                    const nextStage = getNextStage(app.status);

                    return (
                      <div key={app._id} style={{
                        background: 'white', borderRadius: '10px', padding: '14px',
                        marginBottom: '10px', boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
                        borderLeft: `3px solid ${getColumnColor(status)}`,
                        cursor: 'pointer', transition: 'all 0.2s'
                      }} onMouseEnter={e => {
                        e.currentTarget.style.transform = 'translateY(-2px)';
                        e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.1)';
                      }} onMouseLeave={e => {
                        e.currentTarget.style.transform = 'translateY(0)';
                        e.currentTarget.style.boxShadow = '0 1px 2px rgba(0,0,0,0.05)';
                      }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                          <div style={{
                            width: '28px', height: '28px', borderRadius: '50%',
                            background: 'linear-gradient(135deg, #4f46e5, #7c3aed)',
                            color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center',
                            fontWeight: '700', fontSize: '11px'
                          }}>{initials}</div>
                          <div style={{ fontWeight: '600', fontSize: '14px', color: '#111827' }}>{app.applicant?.name}</div>
                        </div>
                        <div style={{ fontSize: '12px', color: '#6b7280', marginBottom: '8px' }}>{app.job?.title}</div>
                        <div style={{ fontSize: '11px', color: '#9ca3af', marginBottom: '10px' }}>
                          Applied {new Date(app.createdAt).toLocaleDateString()}
                        </div>
                        <div style={{ display: 'flex', gap: '6px' }}>
                          {nextStage && (
                            <button
                              onClick={() => openUpdate(app, nextStage)}
                              style={{
                                padding: '4px 10px', borderRadius: '6px', border: 'none',
                                background: '#10b981', color: 'white', fontSize: '11px', fontWeight: '600',
                                cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '2px'
                              }}
                            >
                              {nextStage === 'shortlisted' ? 'Shortlist' : nextStage === 'interview' ? 'Interview' : 'Hire'}
                              <ChevronRight size={12} />
                            </button>
                          )}
                          <button
                            onClick={() => { setSelectedApp(app); setDetailModal(true); }}
                            style={{
                              padding: '4px 10px', borderRadius: '6px', border: '1.5px solid #e5e7eb',
                              background: 'white', color: '#4b5563', fontSize: '11px', fontWeight: '600',
                              cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '2px'
                            }}
                          >
                            <Eye size={12} /> View
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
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
              <div>
                <div style={{ fontSize: '20px', fontWeight: '700', color: '#111827' }}>{selectedApp.applicant?.name}</div>
                <div style={{ color: '#6b7280', fontSize: '14px' }}>{selectedApp.applicant?.email}</div>
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '20px' }}>
              <div><div style={{ fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.5px', color: '#6b7280', fontWeight: '600', marginBottom: '4px' }}>Position</div><div style={{ fontWeight: '600' }}>{selectedApp.job?.title}</div></div>
              <div><div style={{ fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.5px', color: '#6b7280', fontWeight: '600', marginBottom: '4px' }}>Applied</div><div style={{ fontWeight: '600' }}>{new Date(selectedApp.createdAt).toLocaleDateString()}</div></div>
            </div>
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
            <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '24px' }}>
              <button onClick={() => setDetailModal(false)} style={{
                padding: '10px 20px', border: '1.5px solid #e5e7eb', borderRadius: '10px',
                background: 'white', color: '#4b5563', fontSize: '14px', fontWeight: '600', cursor: 'pointer'
              }}>Close</button>
            </div>
          </div>
        </div>
      )}

      {/* Update Modal */}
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
              🔄 Update: {selectedApp.applicant?.name}
            </h2>
            <form onSubmit={handleUpdateStatus}>
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#4b5563', marginBottom: '6px' }}>New Status</label>
                <div style={{ padding: '12px 16px', border: '1.5px solid #e5e7eb', borderRadius: '12px', background: '#f3f4f6', color: '#111827', fontWeight: '600' }}>
                  {stageLabels[updateData.status]}
                </div>
              </div>
              {updateData.status === 'interview' && (
                <>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '16px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#4b5563', marginBottom: '6px' }}>Date</label>
                      <input type="date" value={updateData.interviewDate} onChange={(e) => setUpdateData({ ...updateData, interviewDate: e.target.value })} required
                        style={{ width: '100%', padding: '10px 14px', border: '1.5px solid #e5e7eb', borderRadius: '10px', fontSize: '14px', outline: 'none' }} />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#4b5563', marginBottom: '6px' }}>Time</label>
                      <input type="time" value={updateData.interviewTime} onChange={(e) => setUpdateData({ ...updateData, interviewTime: e.target.value })} required
                        style={{ width: '100%', padding: '10px 14px', border: '1.5px solid #e5e7eb', borderRadius: '10px', fontSize: '14px', outline: 'none' }} />
                    </div>
                  </div>
                  <div style={{ marginBottom: '16px' }}>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#4b5563', marginBottom: '6px' }}>Type</label>
                    <select value={updateData.interviewType} onChange={(e) => setUpdateData({ ...updateData, interviewType: e.target.value })}
                      style={{ width: '100%', padding: '10px 14px', border: '1.5px solid #e5e7eb', borderRadius: '10px', fontSize: '14px', outline: 'none' }}>
                      <option>Technical (Video)</option>
                      <option>System Design (In-person)</option>
                      <option>Behavioral (Video)</option>
                      <option>Culture Fit (In-person)</option>
                    </select>
                  </div>
                </>
              )}
              <div style={{ marginBottom: '24px' }}>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#4b5563', marginBottom: '6px' }}>Notes</label>
                <textarea value={updateData.note} onChange={(e) => setUpdateData({ ...updateData, note: e.target.value })}
                  placeholder="Add notes..."
                  style={{ width: '100%', padding: '10px 14px', border: '1.5px solid #e5e7eb', borderRadius: '10px', fontSize: '14px', minHeight: '80px', resize: 'vertical', outline: 'none', fontFamily: 'inherit' }} />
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
                  {updateData.status === 'acquired' ? '✅ Hire' : 'Update'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Pipeline;
