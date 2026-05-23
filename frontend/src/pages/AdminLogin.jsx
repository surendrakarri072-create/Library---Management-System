import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogIn, Lock, User, ShieldAlert } from 'lucide-react';
import api from '../api';

const AdminLogin = ({ setUser }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('auth/login/', { username, password });
      
      // Check if user is staff
      if (!res.data.is_staff) {
        setError('Access denied. Admin credentials required.');
        return;
      }

      localStorage.setItem('token', res.data.token);
      
      const userRes = await api.get('auth/me/');
      setUser(userRes.data);
      navigate('/');
    } catch (err) {
      setError('Invalid admin credentials');
    }
  };

  return (
    <div style={{ 
      display: 'flex', 
      justifyContent: 'center', 
      alignItems: 'center', 
      minHeight: '85vh',
      position: 'relative'
    }}>
      <div className="glass-card animate-fade-in-up" style={{ width: '100%', maxWidth: '440px', zIndex: 1, borderTop: '4px solid var(--secondary)' }}>
        <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
          <div style={{ 
            width: '64px', 
            height: '64px', 
            background: 'rgba(236, 72, 153, 0.1)', 
            borderRadius: '1rem', 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center',
            margin: '0 auto 1.5rem',
            border: '1px solid rgba(236, 72, 153, 0.2)'
          }}>
            <ShieldAlert size={32} color="var(--secondary)" />
          </div>
          <h1 className="text-gradient" style={{ fontSize: '2.25rem', fontWeight: '800', marginBottom: '0.75rem', letterSpacing: '-0.02em' }}>
            Admin Login
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem' }}>Enter staff credentials to manage the library</p>
        </div>

        {error && (
          <div className="animate-fade-in-up" style={{ 
            background: 'rgba(239, 68, 68, 0.1)', 
            color: 'var(--error)', 
            padding: '1rem', 
            borderRadius: '0.75rem', 
            marginBottom: '1.5rem', 
            textAlign: 'center',
            border: '1px solid rgba(239, 68, 68, 0.2)',
            fontSize: '0.9rem',
            fontWeight: '600'
          }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '1.5rem' }}>
            <label style={{ display: 'block', marginBottom: '0.625rem', color: 'var(--text-muted)', fontSize: '0.9rem', fontWeight: '500' }}>Username</label>
            <div style={{ position: 'relative' }}>
              <User size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input 
                type="text" 
                className="input" 
                style={{ paddingLeft: '2.75rem' }}
                placeholder="Admin username"
                value={username} 
                onChange={(e) => setUsername(e.target.value)} 
                required 
              />
            </div>
          </div>
          <div style={{ marginBottom: '2rem' }}>
            <label style={{ display: 'block', marginBottom: '0.625rem', color: 'var(--text-muted)', fontSize: '0.9rem', fontWeight: '500' }}>Password</label>
            <div style={{ position: 'relative' }}>
              <Lock size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input 
                type="password" 
                className="input" 
                style={{ paddingLeft: '2.75rem' }}
                placeholder="••••••••"
                value={password} 
                onChange={(e) => setPassword(e.target.value)} 
                required 
              />
            </div>
          </div>
          <button type="submit" className="btn" style={{ 
            width: '100%', 
            fontSize: '1.05rem', 
            padding: '1rem',
            background: 'linear-gradient(135deg, var(--secondary), #f43f5e)',
            color: 'white',
            boxShadow: '0 4px 15px rgba(236, 72, 153, 0.3)'
          }}>
            Sign In to Portal
          </button>
        </form>
      </div>
    </div>
  );
};

export default AdminLogin;
