import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle, ChevronLeft, AlertTriangle, User, BookOpen, Calendar, FileText, Search, ChevronDown } from 'lucide-react';
import api from '../api';

/* ── Searchable dropdown ─────────────────────────────────── */
const SearchSelect = ({ placeholder, items, value, onChange, renderLabel, disabled }) => {
  const [open, setOpen]   = useState(false);
  const [query, setQuery] = useState('');

  const filtered = items.filter(i =>
    renderLabel(i).toLowerCase().includes(query.toLowerCase())
  );

  const selected = items.find(i => String(i.id) === String(value));

  return (
    <div style={{ position: 'relative' }}>
      {/* Trigger */}
      <button
        type="button"
        disabled={disabled}
        onClick={() => setOpen(o => !o)}
        style={{
          width: '100%', display: 'flex', justifyContent: 'space-between',
          alignItems: 'center', padding: '0.85rem 1rem',
          background: 'var(--glass)', border: '1px solid var(--border)',
          borderRadius: '10px', color: selected ? 'var(--text)' : 'var(--text-muted)',
          cursor: disabled ? 'not-allowed' : 'pointer', fontSize: '0.95rem',
          transition: 'border-color 0.2s',
        }}
        onFocus={e  => e.currentTarget.style.borderColor = 'var(--primary)'}
        onBlur={e   => e.currentTarget.style.borderColor = 'var(--border)'}
      >
        <span>{selected ? renderLabel(selected) : placeholder}</span>
        <ChevronDown size={16} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
      </button>

      {/* Dropdown */}
      {open && (
        <div style={{
          position: 'absolute', top: 'calc(100% + 6px)', left: 0, right: 0,
          background: '#1a1828', border: '1px solid var(--border)',
          borderRadius: '12px', zIndex: 999, overflow: 'hidden',
          boxShadow: '0 16px 48px rgba(0,0,0,0.5)',
        }}>
          {/* Search input */}
          <div style={{ padding: '0.75rem', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Search size={15} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
            <input
              autoFocus
              type="text"
              placeholder="Search..."
              value={query}
              onChange={e => setQuery(e.target.value)}
              style={{
                background: 'none', border: 'none', outline: 'none',
                color: 'var(--text)', fontSize: '0.9rem', width: '100%',
              }}
            />
          </div>

          {/* Options */}
          <div style={{ maxHeight: '220px', overflowY: 'auto' }}>
            {filtered.length === 0 ? (
              <div style={{ padding: '1rem', color: 'var(--text-muted)', textAlign: 'center', fontSize: '0.9rem' }}>
                No results found
              </div>
            ) : filtered.map(item => (
              <div
                key={item.id}
                onClick={() => { onChange(item.id); setOpen(false); setQuery(''); }}
                style={{
                  padding: '0.75rem 1rem',
                  cursor: 'pointer',
                  fontSize: '0.95rem',
                  background: String(item.id) === String(value) ? 'var(--primary-muted)' : 'transparent',
                  color: String(item.id) === String(value) ? 'var(--primary)' : 'var(--text)',
                  transition: 'background 0.15s',
                }}
                onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.06)'}
                onMouseLeave={e => e.currentTarget.style.background = String(item.id) === String(value) ? 'var(--primary-muted)' : 'transparent'}
              >
                {renderLabel(item)}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

/* ── Main Component ──────────────────────────────────────── */
const IssueBook = () => {
  const navigate = useNavigate();
  const [books, setBooks]               = useState([]);
  const [users, setUsers]               = useState([]);
  const [selectedBook, setSelectedBook] = useState('');
  const [selectedUser, setSelectedUser] = useState('');
  const [dueDate, setDueDate]           = useState('');
  const [notes, setNotes]               = useState('');
  const [loading, setLoading]           = useState(false);
  const [error, setError]               = useState('');
  const [success, setSuccess]           = useState('');

  /* Default due date: today + 1 day (matching backend logic) */
  useEffect(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    setDueDate(d.toISOString().split('T')[0]);
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [booksRes, usersRes] = await Promise.all([
        api.get('books/'),
        api.get('users/'),
      ]);
      setBooks(booksRes.data.filter(b => b.available_count > 0));
      setUsers(usersRes.data.filter(u => !u.is_staff));
    } catch (err) {
      console.error(err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedBook || !selectedUser) return;
    setLoading(true);
    setError('');
    setSuccess('');
    try {
      await api.post('issue/', { book: selectedBook, user: selectedUser });
      setSuccess('Book issued successfully!');
      setTimeout(() => navigate('/return'), 1200);
    } catch (err) {
      setError(err.response?.data?.error || 'Error issuing book. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  /* ── Styles ── */
  const fieldLabel = {
    display: 'block', marginBottom: '0.6rem',
    color: 'var(--text-muted)', fontSize: '0.85rem',
    fontWeight: '600', letterSpacing: '0.3px',
  };
  const requiredStar = { color: '#f87171', marginLeft: '2px' };

  return (
    <div className="animate-fade-in-up" style={{ maxWidth: '600px', margin: '0 auto', padding: '1rem 0 3rem' }}>

      {/* Page title */}
      <div style={{ marginBottom: '1.75rem' }}>
        <h1 className="text-gradient" style={{ fontSize: '2.2rem', fontWeight: '800', letterSpacing: '-0.03em', marginBottom: '0.35rem' }}>
          Issue a Book
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '1rem' }}>
          Create a new checkout record for a student
        </p>
      </div>

      {/* Card */}
      <div className="glass-card" style={{ padding: '0', overflow: 'hidden', borderRadius: '18px' }}>

        {/* Card header */}
        <div style={{
          padding: '1.25rem 1.75rem',
          borderBottom: '1px solid var(--border)',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          background: 'rgba(255,255,255,0.02)',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
            <div style={{
              width: '28px', height: '28px', background: 'rgba(34,197,94,0.15)',
              borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <CheckCircle size={15} style={{ color: '#22c55e' }} />
            </div>
            <span style={{ fontWeight: '700', fontSize: '1rem' }}>Issue Book to Student</span>
          </div>
          <button
            type="button"
            onClick={() => navigate(-1)}
            style={{
              display: 'flex', alignItems: 'center', gap: '0.3rem',
              background: 'none', border: 'none', color: 'var(--text-muted)',
              cursor: 'pointer', fontSize: '0.85rem', fontWeight: '500',
              padding: '0.4rem 0.75rem', borderRadius: '8px',
              transition: 'background 0.2s, color 0.2s',
            }}
            onMouseEnter={e => { e.currentTarget.style.background = 'var(--glass)'; e.currentTarget.style.color = 'var(--text)'; }}
            onMouseLeave={e => { e.currentTarget.style.background = 'none'; e.currentTarget.style.color = 'var(--text-muted)'; }}
          >
            <ChevronLeft size={16} /> Back
          </button>
        </div>

        {/* Form body */}
        <form onSubmit={handleSubmit} style={{ padding: '1.75rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>

          {/* Error / Success banners */}
          {error && (
            <div style={{
              background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.25)',
              borderRadius: '10px', padding: '0.85rem 1rem', color: '#f87171',
              fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '0.6rem',
            }}>
              <AlertTriangle size={16} style={{ flexShrink: 0 }} />
              {error}
            </div>
          )}
          {success && (
            <div style={{
              background: 'rgba(34,197,94,0.1)', border: '1px solid rgba(34,197,94,0.25)',
              borderRadius: '10px', padding: '0.85rem 1rem', color: '#22c55e',
              fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '0.6rem',
            }}>
              <CheckCircle size={16} style={{ flexShrink: 0 }} />
              {success}
            </div>
          )}

          {/* Student */}
          <div>
            <label style={fieldLabel}>
              <User size={13} style={{ display: 'inline', marginRight: '5px', verticalAlign: 'middle' }} />
              Student <span style={requiredStar}>*</span>
            </label>
            <SearchSelect
              placeholder="Search for a student..."
              items={users}
              value={selectedUser}
              onChange={setSelectedUser}
              renderLabel={u => `${u.username}${u.roll_no ? ` (${u.roll_no})` : ''}`}
            />
            <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '0.4rem' }}>
              Only active students with valid accounts are listed.
            </p>
          </div>

          {/* Book */}
          <div>
            <label style={fieldLabel}>
              <BookOpen size={13} style={{ display: 'inline', marginRight: '5px', verticalAlign: 'middle' }} />
              Book <span style={requiredStar}>*</span>
            </label>
            <SearchSelect
              placeholder="Search for a book..."
              items={books}
              value={selectedBook}
              onChange={setSelectedBook}
              renderLabel={b => `${b.title}${b.author ? ` — ${b.author}` : ''} (${b.available_count} left)`}
            />
            <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '0.4rem' }}>
              Only books with available copies are listed.
            </p>
          </div>

          {/* Due Date */}
          <div>
            <label style={fieldLabel}>
              <Calendar size={13} style={{ display: 'inline', marginRight: '5px', verticalAlign: 'middle' }} />
              Due Date <span style={requiredStar}>*</span>
            </label>
            <input
              type="date"
              value={dueDate}
              onChange={e => setDueDate(e.target.value)}
              style={{
                width: '100%', padding: '0.85rem 1rem',
                background: 'var(--glass)', border: '1px solid var(--border)',
                borderRadius: '10px', color: 'var(--text)', fontSize: '0.95rem',
                outline: 'none', cursor: 'pointer', boxSizing: 'border-box',
              }}
              onFocus={e  => e.target.style.borderColor = 'var(--primary)'}
              onBlur={e   => e.target.style.borderColor = 'var(--border)'}
            />
          </div>

          {/* Notes */}
          <div>
            <label style={fieldLabel}>
              <FileText size={13} style={{ display: 'inline', marginRight: '5px', verticalAlign: 'middle' }} />
              Notes
            </label>
            <textarea
              rows={3}
              placeholder="Optional notes about this issue..."
              value={notes}
              onChange={e => setNotes(e.target.value)}
              style={{
                width: '100%', padding: '0.85rem 1rem',
                background: 'var(--glass)', border: '1px solid var(--border)',
                borderRadius: '10px', color: 'var(--text)', fontSize: '0.95rem',
                outline: 'none', resize: 'vertical', fontFamily: 'inherit',
                boxSizing: 'border-box',
              }}
              onFocus={e  => e.target.style.borderColor = 'var(--primary)'}
              onBlur={e   => e.target.style.borderColor = 'var(--border)'}
            />
          </div>

          {/* Fine Policy Banner */}
          <div style={{
            background: 'rgba(234,179,8,0.08)', border: '1px solid rgba(234,179,8,0.25)',
            borderRadius: '10px', padding: '0.85rem 1rem',
            display: 'flex', alignItems: 'center', gap: '0.65rem',
          }}>
            <AlertTriangle size={16} style={{ color: '#eab308', flexShrink: 0 }} />
            <span style={{ color: '#ca8a04', fontSize: '0.85rem' }}>
              <strong>Fine Policy:</strong> ₹20.00 per day will be charged for overdue returns. Default loan period is 1 day.
            </span>
          </div>

          {/* Action Buttons */}
          <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.25rem' }}>
            <button
              type="submit"
              disabled={loading || !selectedBook || !selectedUser}
              className="btn btn-primary"
              style={{
                flex: 1, padding: '0.95rem',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem',
                fontSize: '0.95rem', fontWeight: '700',
                opacity: (!selectedBook || !selectedUser) ? 0.5 : 1,
                cursor: (!selectedBook || !selectedUser) ? 'not-allowed' : 'pointer',
              }}
            >
              <CheckCircle size={18} />
              {loading ? 'Processing...' : 'Issue Book'}
            </button>
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="btn btn-secondary"
              style={{ padding: '0.95rem 1.5rem', fontSize: '0.95rem' }}
            >
              Cancel
            </button>
          </div>

        </form>
      </div>
    </div>
  );
};

export default IssueBook;
