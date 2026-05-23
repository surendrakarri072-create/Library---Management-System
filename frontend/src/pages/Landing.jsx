import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Users, Library } from 'lucide-react';

const Landing = () => {
  return (
    <div style={{ 
      display: 'flex', 
      flexDirection: 'column',
      justifyContent: 'center', 
      alignItems: 'center', 
      minHeight: '85vh',
      position: 'relative'
    }}>
      {/* Background Decorative Element */}
      <div style={{
        position: 'absolute',
        width: '400px',
        height: '400px',
        background: 'var(--primary)',
        filter: 'blur(120px)',
        opacity: '0.1',
        borderRadius: '50%',
        top: '10%',
        left: '20%',
        zIndex: 0
      }}></div>

      <div className="animate-fade-in-up" style={{ zIndex: 1, textAlign: 'center', width: '100%', maxWidth: '800px' }}>
        <div style={{ 
          width: '80px', 
          height: '80px', 
          background: 'linear-gradient(135deg, var(--primary), var(--secondary))', 
          borderRadius: '1.5rem', 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center',
          margin: '0 auto 2rem',
          boxShadow: '0 10px 25px var(--primary-glow)'
        }}>
          <Library size={40} color="white" />
        </div>
        
        <h1 className="text-gradient" style={{ fontSize: '3rem', fontWeight: '800', marginBottom: '1rem', letterSpacing: '-0.03em' }}>
          Welcome to LibAdmin
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '1.25rem', marginBottom: '3rem' }}>
          Select your portal to continue
        </p>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem' }}>
          {/* Admin Portal Card */}
          <Link to="/login/admin" style={{ textDecoration: 'none' }}>
            <div className="glass-card" style={{ 
              padding: '2.5rem', 
              textAlign: 'center',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '1rem',
              height: '100%'
            }}>
              <div style={{ 
                width: '64px', 
                height: '64px', 
                background: 'rgba(236, 72, 153, 0.1)', 
                borderRadius: '50%', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center',
                border: '1px solid rgba(236, 72, 153, 0.2)'
              }}>
                <ShieldCheck size={32} color="var(--secondary)" />
              </div>
              <h2 style={{ fontSize: '1.5rem', fontWeight: '700', color: 'white' }}>Admin Portal</h2>
              <p style={{ color: 'var(--text-muted)' }}>Manage books, inventory, and library settings.</p>
              <div className="btn" style={{ 
                background: 'rgba(236, 72, 153, 0.1)', 
                color: 'var(--secondary)', 
                marginTop: 'auto',
                width: '100%',
                border: '1px solid rgba(236, 72, 153, 0.2)'
              }}>
                Staff Login
              </div>
            </div>
          </Link>

          {/* Member Portal Card */}
          <Link to="/login/user" style={{ textDecoration: 'none' }}>
            <div className="glass-card" style={{ 
              padding: '2.5rem', 
              textAlign: 'center',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '1rem',
              height: '100%'
            }}>
              <div style={{ 
                width: '64px', 
                height: '64px', 
                background: 'rgba(139, 92, 246, 0.1)', 
                borderRadius: '50%', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center',
                border: '1px solid rgba(139, 92, 246, 0.2)'
              }}>
                <Users size={32} color="var(--primary)" />
              </div>
              <h2 style={{ fontSize: '1.5rem', fontWeight: '700', color: 'white' }}>Member Portal</h2>
              <p style={{ color: 'var(--text-muted)' }}>Browse the catalog, issue books, and manage returns.</p>
              <div className="btn" style={{ 
                background: 'rgba(139, 92, 246, 0.1)', 
                color: 'var(--primary)', 
                marginTop: 'auto',
                width: '100%',
                border: '1px solid rgba(139, 92, 246, 0.2)'
              }}>
                Member Login
              </div>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Landing;
