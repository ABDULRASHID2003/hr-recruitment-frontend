import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import { toast } from 'react-toastify';
import { Calendar, Clock, Video, FileText, CheckCircle } from 'lucide-react';

const MyApplications = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchApplications();
  }, []);

  const fetchApplications = async () => {
    try {
      setLoading(true);
      const res = await api.get('/applications');
      setApplications(res.data.applications);
    } catch (error) {
      toast.error('Failed to load applications');
    } finally {
      setLoading(false);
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

  if (loading) return <div style={{ textAlign: 'center', padding: '48px' }}>Loading your applications...</div>;

  if (applications.length === 0) {
    return (
      <div>
        <div style={{
          background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
          color: 'white', padding: '32px', borderRadius: '16px', marginBottom: '24px'
        }}>
          <h1 style={{ fontSize: '28px', fontWeight: '700', marginBottom: '8px' }}>📬 My Applications</h1>
          <p style={{ opacity: 0.9, fontSize: '15px' }}>Track your job application progress</p>
        </div>
        <div style={{ textAlign: 'center', padding: '64px 20px', color: '#6b7280' }}>
          <div style={{ fontSize: '64px', marginBottom: '16px' }}>📭</div>
          <div style={{ fontSize: '20px', fontWeight: '700', marginBottom: '8px', color: '#111827' }}>No applications yet</div>
          <div>Browse jobs and apply to track your progress here.</div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div style={{
        background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
        color: 'white', padding: '32px', borderRadius: '16px', marginBottom: '24px'
      }}>
        <h1 style={{ fontSize: '28px', fontWeight: '700', marginBottom: '8px' }}>📬 My Applications</h1>
        <p style={{ opacity: 0.9, fontSize: '15px' }}>Track your job application progress</p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        {applications.map((app) => {
          const stageIndex = stages.indexOf(app.status);
          const isRejected = app.status === 'rejected';
          const stageList = isRejected ? [...stages, 'rejected'] : stages;

          return (
            <div key={app._id} style={{
              background: 'white', borderRadius: '16px', padding: '24px',
              boxShadow: '0 1px 3px rgba(0,0,0,0.08)', border: '1.5px solid #e5e7eb'
            }}>
              {/* Header */}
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
                          {isCompleted ? <CheckCircle size={20} /> : i + 1}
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
                <div style={{
                  background: '#e0e7ff', borderRadius: '12px', padding: '16px', marginTop: '16px'
                }}>
                  <div style={{ fontWeight: '700', fontSize: '15px', color: '#4f46e5', marginBottom: '10px' }}>
                    📅 Upcoming Interview
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', color: '#374151', marginBottom: '6px' }}>
                    <Calendar size={16} />
                    {new Date(app.interviewDate).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })} at {app.interviewTime}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', color: '#374151' }}>
                    <Video size={16} />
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
                  <div style={{
                    position: 'absolute', left: '8px', top: '4px', bottom: '4px',
                    width: '2px', background: '#e5e7eb'
                  }} />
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
                  <FileText size={16} />
                  View My CV
                </a>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default MyApplications;
