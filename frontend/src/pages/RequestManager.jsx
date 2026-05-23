import React, { useState, useEffect } from 'react';
import { CheckCircle, XCircle, Clock, User, BookOpen, AlertCircle } from 'lucide-react';
import api from '../api';

const RequestManager = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    try {
      const res = await api.get('requests/');
      setRequests(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleAction = async (id, action) => {
    if (!window.confirm(`Are you sure you want to ${action} this request?`)) return;
    
    setLoading(true);
    try {
      await api.post(`requests/${id}/${action}/`);
      alert(`Request ${action}ed successfully`);
      fetchRequests();
    } catch (err) {
      alert(err.response?.data?.error || `Error ${action}ing request`);
    } finally {
      setLoading(false);
    }
  };

  const pendingRequests = requests.filter(r => r.status === 'PENDING');
  const pastRequests = requests.filter(r => r.status !== 'PENDING');

  return (
    <div className="animate-fade-in-up">
      <div style={{ marginBottom: '2.5rem' }}>
        <h1 className="text-gradient" style={{ fontSize: '2.5rem', fontWeight: '800', marginBottom: '0.5rem', letterSpacing: '-0.03em' }}>
          Borrow Requests
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem' }}>Review and manage student book requests</p>
      </div>

      <div style={{ display: 'grid', gap: '2rem' }}>
        {/* Active Requests Section */}
        <section>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
            <Clock size={20} className="text-primary" />
            <h2 style={{ fontSize: '1.5rem', fontWeight: '700' }}>Active Requests ({pendingRequests.length})</h2>
          </div>

          <div className="glass-card" style={{ padding: '0', overflow: 'hidden' }}>
            <div className="table-container">
              <table className="table">
                <thead>
                  <tr>
                    <th>Student Name</th>
                    <th>Requested Book</th>
                    <th>Request Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {pendingRequests.map((req) => (
                    <tr key={req.id}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                          <User size={16} className="text-muted" />
                          <span style={{ fontWeight: '600' }}>{req.user_name}</span>
                        </div>
                      </td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                          <BookOpen size={16} className="text-primary" />
                          <span style={{ fontWeight: '600' }}>{req.book_title}</span>
                        </div>
                      </td>
                      <td className="text-muted">{new Date(req.request_date).toLocaleDateString()}</td>
                      <td>
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                          <button 
                            onClick={() => handleAction(req.id, 'approve')} 
                            className="btn btn-primary" 
                            style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }}
                            disabled={loading}
                          >
                            <CheckCircle size={16} /> Approve
                          </button>
                          <button 
                            onClick={() => handleAction(req.id, 'reject')} 
                            className="btn btn-secondary" 
                            style={{ padding: '0.5rem 1rem', fontSize: '0.85rem', color: 'var(--error)' }}
                            disabled={loading}
                          >
                            <XCircle size={16} /> Reject
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {pendingRequests.length === 0 && (
                <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                  No pending requests at the moment.
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Past Requests Section */}
        <section>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
            <AlertCircle size={20} className="text-muted" />
            <h2 style={{ fontSize: '1.5rem', fontWeight: '700', color: 'var(--text-muted)' }}>Past Activity</h2>
          </div>

          <div className="glass-card" style={{ padding: '0', overflow: 'hidden', opacity: 0.8 }}>
            <div className="table-container">
              <table className="table">
                <thead>
                  <tr>
                    <th>Student Name</th>
                    <th>Book</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {pastRequests.map((req) => (
                    <tr key={req.id}>
                      <td>{req.user_name}</td>
                      <td>{req.book_title}</td>
                      <td>
                        <span className={`badge ${req.status === 'APPROVED' ? 'badge-success' : 'badge-danger'}`}>
                          {req.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default RequestManager;
