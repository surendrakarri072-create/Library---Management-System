import React, { useState, useEffect } from 'react';
import { RotateCcw, CheckCircle, AlertCircle, List, Download } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import api from '../api';

const ReturnBook = ({ user }) => {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('ISSUED'); // 'ISSUED', 'OVERDUE', 'RETURNED', 'ALL'
  const navigate = useNavigate();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const res = await api.get('issue-records/');
      setRecords(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleReturn = async (id) => {
    if (!window.confirm('Return this book?')) return;
    
    setLoading(true);
    try {
      const res = await api.post(`issue-records/${id}/return_book/`);
      alert(res.data.message || 'Book returned successfully');
      fetchData();
    } catch (err) {
      alert(err.response?.data?.error || 'Error returning book');
    } finally {
      setLoading(false);
    }
  };

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // Process and format records
  const processedRecords = records.map(record => {
    const dueDate = record.due_date ? new Date(record.due_date) : null;
    const isLate = record.status !== 'RETURNED' && dueDate && today > dueDate;
    const daysLate = isLate ? Math.floor((today - dueDate) / (1000 * 60 * 60 * 24)) : 0;
    const estimatedFine = daysLate > 0 ? daysLate * 20 : 0;
    const fineDisplay = record.status === 'RETURNED' && record.fine_amount > 0 ? record.fine_amount : estimatedFine;

    return {
      ...record,
      isLate,
      fineDisplay
    };
  });

  const overdueCount = processedRecords.filter(r => r.isLate).length;

  const filteredRecords = processedRecords.filter(r => {
    if (activeTab === 'ISSUED') return r.status === 'ISSUED' && !r.isLate;
    if (activeTab === 'OVERDUE') return r.isLate;
    if (activeTab === 'RETURNED') return r.status === 'RETURNED';
    return true; // 'ALL'
  });

  // Date formatter
  const formatDate = (dateString) => {
    if (!dateString) return '—';
    const d = new Date(dateString);
    return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  };

  return (
    <div className="animate-fade-in-up">
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem' }}>
        <List size={28} />
        <h1 style={{ fontSize: '2rem', fontWeight: '800' }}>Issued Books</h1>
      </div>

      <div className="action-bar">
        <div className="tab-group">
          <button 
            className={`tab-btn ${activeTab === 'ISSUED' ? 'active' : ''}`}
            onClick={() => setActiveTab('ISSUED')}
          >
            <CheckCircle size={16} /> Issued
          </button>
          <button 
            className={`tab-btn ${activeTab === 'OVERDUE' ? 'active' : ''}`}
            onClick={() => setActiveTab('OVERDUE')}
          >
            <AlertCircle size={16} /> Overdue 
            {overdueCount > 0 && <span className="tab-badge">{overdueCount}</span>}
          </button>
          <button 
            className={`tab-btn ${activeTab === 'RETURNED' ? 'active' : ''}`}
            onClick={() => setActiveTab('RETURNED')}
          >
            <RotateCcw size={16} /> Returned
          </button>
          <button 
            className={`tab-btn ${activeTab === 'ALL' ? 'active' : ''}`}
            onClick={() => setActiveTab('ALL')}
          >
            All Records
          </button>
        </div>

        <div className="action-buttons">
          <button className="btn-outline">
            <Download size={18} /> Export CSV
          </button>
        </div>
      </div>

      <div className="glass-card" style={{ padding: '0', overflow: 'hidden' }}>
        <div className="table-container" style={{ border: 'none', borderRadius: '0' }}>
          <table className="table">
            <thead>
              <tr>
                <th>#</th>
                <th>BOOK</th>
                <th>STUDENT</th>
                <th>ISSUE DATE</th>
                <th>DUE DATE</th>
                <th>RETURN DATE</th>
                <th>FINE</th>
                <th>STATUS</th>
                <th>ACTION</th>
              </tr>
            </thead>
            <tbody>
              {filteredRecords.map((record, index) => (
                <tr key={record.id} className={record.isLate ? 'row-overdue' : ''}>
                  <td className="text-muted">{index + 1}</td>
                  <td>
                    <div style={{ fontWeight: '700', color: 'white', marginBottom: '4px' }}>{record.book_title}</div>
                    <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{record.book_author || 'Unknown Author'}</div>
                  </td>
                  <td style={{ fontWeight: '600' }}>{record.user_name}</td>
                  <td className="text-muted">{formatDate(record.issue_date)}</td>
                  <td>
                    <div style={{ color: record.isLate ? '#ef4444' : 'var(--text-muted)', fontWeight: record.isLate ? '600' : 'normal' }}>
                      {formatDate(record.due_date)}
                    </div>
                    {record.isLate && <div style={{ fontSize: '0.8rem', color: '#ef4444', marginTop: '2px' }}>Overdue!</div>}
                  </td>
                  <td className="text-muted">{formatDate(record.return_date)}</td>
                  <td className="text-muted">{record.fineDisplay > 0 ? `₹${record.fineDisplay}` : '—'}</td>
                  <td>
                    {record.status === 'RETURNED' ? (
                      <span className="badge badge-success">Returned</span>
                    ) : record.isLate ? (
                      <span className="badge badge-danger" style={{ display: 'flex', alignItems: 'center', gap: '4px', width: 'fit-content' }}>
                        <AlertCircle size={12} /> Overdue
                      </span>
                    ) : (
                      <span className="badge badge-success" style={{ display: 'flex', alignItems: 'center', gap: '4px', width: 'fit-content' }}>
                        <CheckCircle size={12} /> Issued
                      </span>
                    )}
                  </td>
                  <td>
                    <button 
                      onClick={() => handleReturn(record.id)} 
                      className="btn-return" 
                      disabled={loading || record.status === 'RETURNED' || !user.is_staff}
                    >
                      <RotateCcw size={14} /> Return
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filteredRecords.length === 0 && (
            <div style={{ padding: '4rem', textAlign: 'center', color: 'var(--text-muted)' }}>No records found for this category.</div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ReturnBook;
