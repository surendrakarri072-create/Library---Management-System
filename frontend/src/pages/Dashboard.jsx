import React, { useState, useEffect } from 'react';
import { Book, Users, BookOpen, CheckCircle, Clock, AlertCircle, Coins } from 'lucide-react';
import api from '../api';

const Dashboard = () => {
  const [stats, setStats] = useState({
    total_books: 0,
    total_users: 0,
    total_issued: 0,
    total_returned: 0,
    total_fine: 0
  });
  const [recentIssues, setRecentIssues] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsRes, issuesRes] = await Promise.all([
          api.get('stats/'),
          api.get('issue-records/')
        ]);
        setStats(statsRes.data);
        
        // Sort issues by issue_date descending
        const sortedIssues = issuesRes.data.sort((a, b) => new Date(b.issue_date) - new Date(a.issue_date));
        setRecentIssues(sortedIssues);
      } catch (err) {
        console.error(err);
      }
    };
    fetchData();
  }, []);

  const cards = [
    { title: 'Total Books', value: stats.total_books, icon: <Book size={24} />, color: '#8b5cf6' },
    { title: 'Total Members', value: stats.total_users, icon: <Users size={24} />, color: '#ec4899' },
    { title: 'Currently Issued', value: stats.total_issued, icon: <BookOpen size={24} />, color: '#f59e0b' },
    { title: 'Total Returns', value: stats.total_returned, icon: <CheckCircle size={24} />, color: '#10b981' },
    { title: 'Total Fine', value: `₹${stats.total_fine}`, icon: <Coins size={24} />, color: '#ef4444' },
  ];

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const overdueBooks = recentIssues.filter(record => {
    if (record.status === 'RETURNED') return false;
    const dueDate = record.due_date ? new Date(record.due_date) : null;
    return dueDate && today > dueDate;
  });

  const activeIssues = recentIssues.slice(0, 5); // Just show top 5 recent for activity

  return (
    <div className="animate-fade-in-up">
      <div style={{ marginBottom: '2.5rem' }}>
        <h1 className="text-gradient" style={{ fontSize: '2.5rem', fontWeight: '800', marginBottom: '0.5rem', letterSpacing: '-0.03em' }}>
          Library Analytics
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem' }}>Real-time overview of your library ecosystem</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.5rem', marginBottom: '2.5rem' }}>
        {cards.map((card, index) => (
          <div key={index} className="glass-card" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
            <div style={{ 
              width: '56px', 
              height: '56px', 
              background: `${card.color}15`, 
              borderRadius: '1rem', 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center',
              border: `1px solid ${card.color}30`,
              color: card.color
            }}>
              {card.icon}
            </div>
            <div>
              <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)', fontWeight: '500' }}>{card.title}</div>
              <div style={{ fontSize: '1.75rem', fontWeight: '800', color: 'white' }}>{card.value}</div>
            </div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
        {/* Recent Activity Table */}
        <div className="glass-card" style={{ padding: '2rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
            <Clock size={20} className="text-primary" />
            <h2 style={{ fontSize: '1.25rem', fontWeight: '700' }}>Recent Activity</h2>
          </div>
          <div className="table-container" style={{ background: 'transparent', border: 'none' }}>
            <table className="table">
              <thead>
                <tr>
                  <th>Member</th>
                  <th>Book</th>
                  <th>Date</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {activeIssues.map((record) => (
                  <tr key={record.id}>
                    <td style={{ fontWeight: '600' }}>{record.user_name}</td>
                    <td><span style={{ fontWeight: '700', color: 'white' }}>{record.book_title}</span></td>
                    <td className="text-muted">{record.issue_date}</td>
                    <td>
                      <span className={`badge ${record.status === 'RETURNED' ? 'badge-success' : 'badge-warning'}`}>
                        {record.status}
                      </span>
                    </td>
                  </tr>
                ))}
                {activeIssues.length === 0 && (
                  <tr>
                    <td colSpan="4" style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>No recent activity.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Overdue Books Widget */}
        <div className="glass-card" style={{ padding: '2rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
            <AlertCircle size={20} style={{ color: '#ef4444' }} />
            <h2 style={{ fontSize: '1.25rem', fontWeight: '700' }}>Overdue Books</h2>
          </div>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {overdueBooks.length > 0 ? (
              overdueBooks.slice(0, 5).map((record) => {
                const dueDate = new Date(record.due_date);
                const daysLate = Math.floor((today - dueDate) / (1000 * 60 * 60 * 24));
                const fine = daysLate * 20;

                return (
                  <div key={record.id} style={{ 
                    padding: '1rem', 
                    borderRadius: '0.75rem', 
                    background: 'rgba(239, 68, 68, 0.05)',
                    border: '1px solid rgba(239, 68, 68, 0.1)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.25rem'
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <span style={{ fontWeight: '700', color: 'white', fontSize: '0.95rem' }}>{record.book_title}</span>
                      <span style={{ color: '#ef4444', fontWeight: '700', fontSize: '0.85rem' }}>₹{fine}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.25rem' }}>
                      <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{record.user_name}</span>
                      <span style={{ fontSize: '0.8rem', color: '#ef4444', background: 'rgba(239, 68, 68, 0.1)', padding: '2px 6px', borderRadius: '4px' }}>
                        {daysLate} {daysLate === 1 ? 'day' : 'days'} late
                      </span>
                    </div>
                  </div>
                );
              })
            ) : (
              <div style={{ textAlign: 'center', padding: '2rem 0', color: 'var(--text-muted)', fontSize: '0.95rem' }}>
                No overdue books right now. Great job!
              </div>
            )}
            
            {overdueBooks.length > 5 && (
              <div style={{ textAlign: 'center', fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>
                + {overdueBooks.length - 5} more overdue books
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
