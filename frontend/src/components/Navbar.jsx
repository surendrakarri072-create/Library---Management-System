import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Book, RotateCcw, BookPlus, LogOut, Library, User as UserIcon, UserPlus, Users, Clock } from 'lucide-react';

const Navbar = ({ user, setUser }) => {
  const location = useLocation();
  const navigate = useNavigate();

  if (!user) return null;

  const handleLogout = () => {
    localStorage.removeItem('token');
    setUser(null);
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path;

  return (
    <aside className="sidebar">
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '0 0.5rem 2rem' }}>
        <div style={{ 
          width: '40px', 
          height: '40px', 
          background: 'linear-gradient(135deg, var(--primary), var(--secondary))', 
          borderRadius: '0.75rem', 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center',
          boxShadow: '0 8px 16px var(--primary-glow)'
        }}>
          <Library size={24} color="white" />
        </div>
        <span style={{ fontSize: '1.25rem', fontWeight: '800', letterSpacing: '-0.02em' }}>LibAdmin</span>
      </div>

      <div style={{ flex: 1 }}>
        <div className="nav-links">
          {user.is_staff && (
            <Link to="/" className={`nav-link ${isActive('/') ? 'active' : ''}`}>
              <Library size={20} /> Dashboard
            </Link>
          )}
          <Link to={user.is_staff ? "/books" : "/"} className={`nav-link ${isActive(user.is_staff ? '/books' : '/') ? 'active' : ''}`}>
            <Book size={20} /> Catalog
          </Link>
          {user.is_staff && (
            <Link to="/requests" className={`nav-link ${isActive('/requests') ? 'active' : ''}`}>
              <Clock size={20} /> Requests
            </Link>
          )}
          {user.is_staff && (
            <Link to="/issue" className={`nav-link ${isActive('/issue') ? 'active' : ''}`}>
              <UserPlus size={20} /> Issue Book
            </Link>
          )}

          {user.is_staff && (
            <Link to="/members" className={`nav-link ${isActive('/members') ? 'active' : ''}`}>
              <Users size={20} /> Members
            </Link>
          )}

          <Link to="/return" className={`nav-link ${isActive('/return') ? 'active' : ''}`}>
            <RotateCcw size={20} /> {user.is_staff ? 'Returns' : 'My Books'}
          </Link>
          {user.is_staff && (
            <Link to="/books/add" className={`nav-link ${isActive('/books/add') ? 'active' : ''}`}>
              <BookPlus size={20} /> Add Book
            </Link>
          )}
        </div>
      </div>


      <div style={{ 
        paddingTop: '2rem', 
        borderTop: '1px solid var(--border)',
        display: 'flex',
        flexDirection: 'column',
        gap: '1rem'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0 0.5rem' }}>
          <div style={{ 
            width: '32px', 
            height: '32px', 
            background: 'var(--glass)', 
            borderRadius: '50%', 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center',
            border: '1px solid var(--border)'
          }}>
            <UserIcon size={16} className="text-primary" />
          </div>
          <div style={{ overflow: 'hidden' }}>
            <div style={{ fontSize: '0.875rem', fontWeight: '700', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user.username}</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{user.is_staff ? 'Administrator' : 'Member'}</div>
          </div>
        </div>
        
        <button onClick={handleLogout} className="btn btn-secondary" style={{ width: '100%', justifyContent: 'flex-start', padding: '0.75rem 1rem' }}>
          <LogOut size={18} /> Logout
        </button>
      </div>
    </aside>
  );
};

export default Navbar;
