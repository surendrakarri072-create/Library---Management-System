import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Save, ArrowLeft } from 'lucide-react';
import api from '../api';

const BookForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    title: '',
    author: '',
    isbn: '',
    quantity: 1,
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (id) {
      fetchBook();
    }
  }, [id]);

  const fetchBook = async () => {
    try {
      const res = await api.get(`books/${id}/`);
      setFormData(res.data);
    } catch (err) {
      alert('Error fetching book details');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (id) {
        await api.put(`books/${id}/`, formData);
      } else {
        await api.post('books/', formData);
      }
      navigate('/');
    } catch (err) {
      alert('Error saving book');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: '600px', margin: '0 auto' }}>
      <button onClick={() => navigate(-1)} className="btn btn-secondary" style={{ marginBottom: '1.5rem' }}>
        <ArrowLeft size={18} /> Back
      </button>

      <div className="glass-card">
        <h1 style={{ marginBottom: '2rem' }}>{id ? 'Edit Book' : 'Add New Book'}</h1>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Title</label>
            <input 
              type="text" 
              className="input" 
              value={formData.title} 
              onChange={(e) => setFormData({ ...formData, title: e.target.value })} 
              required 
            />
          </div>
          <div className="form-group">
            <label>Author</label>
            <input 
              type="text" 
              className="input" 
              value={formData.author} 
              onChange={(e) => setFormData({ ...formData, author: e.target.value })} 
              required 
            />
          </div>
          <div className="form-group">
            <label>ISBN</label>
            <input 
              type="text" 
              className="input" 
              value={formData.isbn} 
              onChange={(e) => setFormData({ ...formData, isbn: e.target.value })} 
              required 
            />
          </div>
          <div className="form-group">
            <label>Total Quantity</label>
            <input 
              type="number" 
              className="input" 
              value={formData.quantity} 
              onChange={(e) => setFormData({ ...formData, quantity: parseInt(e.target.value) })} 
              min="1"
              required 
            />
          </div>
          <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }} disabled={loading}>
            <Save size={20} /> {loading ? 'Saving...' : 'Save Book'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default BookForm;
