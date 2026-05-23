import React, { useState, useEffect } from 'react';
import { Users, UserPlus, Trash2, Mail, Phone, Search, Key, Edit2, X } from 'lucide-react';
import api from '../api';

const MemberList = () => {
  const [members, setMembers] = useState([]);
  const [search, setSearch] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingMemberId, setEditingMemberId] = useState(null);
  const [newMember, setNewMember] = useState({ username: '', email: '', phone: '', roll_no: '', password: '' });

  useEffect(() => {
    fetchMembers();
  }, []);

  useEffect(() => {
    if (showAddForm) {
      document.body.classList.add('body-lock');
    } else {
      document.body.classList.remove('body-lock');
    }
    return () => document.body.classList.remove('body-lock');
  }, [showAddForm]);

  const fetchMembers = async () => {
    try {
      const res = await api.get('users/');
      // Filter out staff if needed, or show all
      setMembers(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this member?')) {
      try {
        await api.delete(`users/${id}/`);
        fetchMembers();
      } catch (err) {
        alert('Error deleting member');
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        username: newMember.username,
        email: newMember.email,
        phone: newMember.phone,
        roll_no: newMember.roll_no,
      };
      
      // Include password if creating and filled, or editing and filled
      if (!editingMemberId || newMember.password) {
        payload.password = newMember.password;
      }

      if (editingMemberId) {
        await api.patch(`users/${editingMemberId}/`, payload);
        alert('Member updated successfully!');
      } else {
        payload.is_staff = false;
        await api.post('users/', payload);
        alert(`Member added successfully! ${newMember.password ? '' : 'Default password is member123'}`);
      }
      
      setShowAddForm(false);
      setEditingMemberId(null);
      setNewMember({ username: '', email: '', phone: '', roll_no: '', password: '' });
      fetchMembers();
    } catch (err) {
      alert(editingMemberId ? 'Error updating member.' : 'Error adding member. Ensure username is unique.');
    }
  };

  const handleEditClick = (member) => {
    setEditingMemberId(member.id);
    setNewMember({ 
      username: member.username, 
      email: member.email, 
      phone: member.phone || '', 
      roll_no: member.roll_no || '', 
      password: ''
    });
    setShowAddForm(true);
  };

  const toggleForm = () => {
    if (showAddForm) {
      setEditingMemberId(null);
      setNewMember({ username: '', email: '', phone: '', roll_no: '', password: '' });
    }
    setShowAddForm(!showAddForm);
  };

  const handleEditPassword = async (id, username) => {
    const newPassword = window.prompt(`Enter new password for ${username}:`);
    if (!newPassword) return; // Cancelled or empty

    try {
      await api.post(`users/${id}/set_password/`, { password: newPassword });
      alert(`Password updated successfully for ${username}`);
    } catch (err) {
      alert('Error updating password');
    }
  };

  const filteredMembers = members.filter(m => 
    m.username.toLowerCase().includes(search.toLowerCase()) ||
    m.email?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="animate-fade-in-up">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '2.5rem' }}>
        <div>
          <h1 className="text-gradient" style={{ fontSize: '2.5rem', fontWeight: '800', marginBottom: '0.5rem', letterSpacing: '-0.03em' }}>
            Member Directory
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem' }}>Manage library users and access permissions</p>
        </div>
        
        <div style={{ display: 'flex', gap: '1rem' }}>
          <div style={{ position: 'relative', width: '320px' }}>
            <Search style={{ position: 'absolute', left: '1.125rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} size={18} />
            <input 
              type="text" 
              className="input" 
              placeholder="Search by name or email..." 
              style={{ paddingLeft: '3.25rem' }}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <button onClick={toggleForm} className="btn btn-primary">
            <UserPlus size={18} /> {showAddForm ? 'Cancel' : 'Add Member'}
          </button>
        </div>
      </div>

      {showAddForm && (
        <div className="modal-overlay" onClick={toggleForm}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="glass-card" style={{ padding: '2.5rem', position: 'relative' }}>
              <button 
                onClick={toggleForm}
                style={{ 
                  position: 'absolute', top: '1.25rem', right: '1.25rem', 
                  background: 'none', border: 'none', color: 'var(--text-muted)', 
                  cursor: 'pointer', padding: '0.5rem'
                }}
              >
                <X size={20} />
              </button>

              <div style={{ marginBottom: '2rem', textAlign: 'center' }}>
                <div style={{ 
                  width: '64px', height: '64px', background: 'var(--primary)15', 
                  borderRadius: '1rem', display: 'flex', alignItems: 'center', 
                  justifyContent: 'center', margin: '0 auto 1rem', border: '1px solid var(--primary)30'
                }}>
                  <UserPlus size={28} className="text-primary" />
                </div>
                <h2 style={{ fontSize: '1.75rem', fontWeight: '800' }}>
                  {editingMemberId ? 'Update Member' : 'Add New Member'}
                </h2>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', marginTop: '0.5rem' }}>
                  {editingMemberId ? 'Modify existing member details' : 'Register a new library member'}
                </p>
              </div>

              <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)', fontSize: '0.9rem', fontWeight: '500' }}>Username</label>
                  <input 
                    type="text" className="input" placeholder="Enter username" required
                    value={newMember.username} onChange={e => setNewMember({...newMember, username: e.target.value})}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)', fontSize: '0.9rem', fontWeight: '500' }}>Email Address</label>
                  <input 
                    type="email" className="input" placeholder="Enter email address" required
                    value={newMember.email} onChange={e => setNewMember({...newMember, email: e.target.value})}
                  />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div>
                    <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)', fontSize: '0.9rem', fontWeight: '500' }}>Phone Number</label>
                    <input 
                      type="text" className="input" placeholder="Enter phone"
                      value={newMember.phone} onChange={e => setNewMember({...newMember, phone: e.target.value})}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)', fontSize: '0.9rem', fontWeight: '500' }}>Roll No (Optional)</label>
                    <input 
                      type="text" className="input" placeholder="e.g. lib001"
                      value={newMember.roll_no} onChange={e => setNewMember({...newMember, roll_no: e.target.value})}
                    />
                  </div>
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)', fontSize: '0.9rem', fontWeight: '500' }}>
                    {editingMemberId ? 'New Password (Optional)' : 'Password (Optional)'}
                  </label>
                  <input 
                    type="password" className="input" placeholder={editingMemberId ? 'Leave blank to keep current' : 'Default: member123'}
                    value={newMember.password} onChange={e => setNewMember({...newMember, password: e.target.value})}
                  />
                </div>
                <div style={{ marginTop: '1rem', display: 'flex', gap: '1rem' }}>
                  <button type="button" onClick={toggleForm} className="btn btn-secondary" style={{ flex: 1 }}>Cancel</button>
                  <button type="submit" className="btn btn-primary" style={{ flex: 2 }}>
                    {editingMemberId ? 'Save Changes' : 'Create Member'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      <div className="glass-card" style={{ padding: '0', overflow: 'hidden' }}>
        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>Member Details</th>
                <th>Contact Info</th>
                <th>Role</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredMembers.map((member) => (
                <tr key={member.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                      <div style={{ 
                        width: '40px', height: '40px', background: 'var(--glass)', 
                        borderRadius: '50%', display: 'flex', alignItems: 'center', 
                        justifyContent: 'center', border: '1px solid var(--border)'
                      }}>
                        <Users size={18} className="text-primary" />
                      </div>
                      <span style={{ fontWeight: '700', color: 'white' }}>{member.username}</span>
                    </div>
                  </td>
                  <td>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                        <Mail size={14} /> {member.email}
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                        <Phone size={14} /> {member.phone || 'N/A'}
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                        <span>Roll No:</span> {member.roll_no || 'N/A'}
                      </div>
                    </div>
                  </td>
                  <td>
                    <span className={`badge ${member.is_staff ? 'badge-warning' : 'badge-success'}`}>
                      {member.is_staff ? 'Staff' : 'Member'}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button 
                        onClick={() => handleEditClick(member)} 
                        className="btn btn-secondary" 
                        style={{ padding: '0.5rem', color: 'var(--text)' }}
                        title="Edit Details"
                      >
                        <Edit2 size={16} />
                      </button>
                      <button 
                        onClick={() => handleEditPassword(member.id, member.username)} 
                        className="btn btn-secondary" 
                        style={{ padding: '0.5rem', color: 'var(--primary)' }}
                        title="Edit Password"
                      >
                        <Key size={16} />
                      </button>
                      <button 
                        onClick={() => handleDelete(member.id)} 
                        className="btn btn-secondary" 
                        style={{ padding: '0.5rem', color: 'var(--error)' }}
                        disabled={member.is_staff} // Prevent deleting staff from here
                        title="Delete Member"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default MemberList;
