import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, Edit, Trash2, Plus, BookOpen } from 'lucide-react';
import api from '../api';

const BookList = ({ user }) => {
  const navigate = useNavigate();
  const [books, setBooks] = useState([]);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchBooks();
  }, [search]);

  const fetchBooks = async () => {
    try {
      const res = await api.get(`books/?q=${search}`);
      setBooks(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const deleteBook = async (id) => {
    if (window.confirm('Are you sure you want to delete this book?')) {
      try {
        await api.delete(`books/${id}/`);
        fetchBooks();
      } catch (err) {
        alert('Error deleting book');
      }
    }
  };

  const requestBook = async (id) => {
    try {
      await api.post('requests/', { book: id });
      alert('Request sent successfully! Please wait for admin approval.');
      fetchBooks();
    } catch (err) {
      alert(err.response?.data?.error || 'Error sending request');
    }
  };



  return (
    <div className="animate-fade-in-up">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '2.5rem' }}>
        <div>
          <h1 className="text-gradient" style={{ fontSize: '2.5rem', fontWeight: '800', marginBottom: '0.5rem', letterSpacing: '-0.03em' }}>
            Books Collection
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem' }}>Manage and explore our library catalog</p>
        </div>
        
        <div style={{ display: 'flex', gap: '1rem' }}>
          <div style={{ position: 'relative', width: '320px' }}>
            <Search style={{ position: 'absolute', left: '1.125rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} size={18} />
            <input 
              type="text" 
              className="input" 
              placeholder="Search title, author or ISBN..." 
              style={{ paddingLeft: '3.25rem' }}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          {user.is_staff && (
            <Link to="/books/add" className="btn btn-primary">
              <Plus size={18} /> Add Book
            </Link>
          )}
        </div>
      </div>

      <div className="glass-card" style={{ padding: '0', overflow: 'hidden' }}>
        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>Book Information</th>
                <th>ISBN</th>
                <th>Inventory</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {books.map((book) => (
                <tr key={book.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                      <div style={{ 
                        width: '40px', 
                        height: '52px', 
                        background: 'var(--glass)', 
                        borderRadius: '0.5rem',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        border: '1px solid var(--border)'
                      }}>
                        <BookOpen size={20} style={{ color: 'var(--primary)' }} />
                      </div>
                      <div>
                        <div style={{ fontWeight: '700', fontSize: '1rem', color: 'white' }}>{book.title}</div>
                        <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>by {book.author}</div>
                      </div>
                    </div>
                  </td>
                  <td style={{ fontFamily: 'monospace', color: 'var(--text-muted)' }}>{book.isbn}</td>
                  <td>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                      <div style={{ fontSize: '0.875rem' }}>
                        <span style={{ fontWeight: '700', color: 'white' }}>{book.available_count}</span>
                        <span style={{ color: 'var(--text-muted)' }}> / {book.quantity}</span>
                      </div>
                      <div style={{ width: '80px', height: '4px', background: 'rgba(255,255,255,0.1)', borderRadius: '2px' }}>
                        <div style={{ 
                          width: `${(book.available_count / book.quantity) * 100}%`, 
                          height: '100%', 
                          background: book.available_count > 0 ? 'var(--success)' : 'var(--error)',
                          borderRadius: '2px'
                        }}></div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <span className={`badge ${book.available_count > 0 ? 'badge-success' : 'badge-danger'}`}>
                      {book.available_count > 0 ? 'In Stock' : 'Out of Stock'}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      {user.is_staff ? (
                        <>
                          <Link to={`/books/edit/${book.id}`} className="btn btn-secondary" style={{ padding: '0.625rem' }}>
                            <Edit size={16} />
                          </Link>
                          <button onClick={() => deleteBook(book.id)} className="btn btn-secondary" style={{ padding: '0.625rem', color: 'var(--error)' }}>
                            <Trash2 size={16} />
                          </button>
                        </>
                      ) : (
                        <button 
                          onClick={() => requestBook(book.id)} 
                          className="btn btn-primary" 
                          style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }}
                          disabled={book.available_count <= 0}
                        >
                          Request Book
                        </button>

                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {books.length === 0 && (
          <div style={{ padding: '4rem', textAlign: 'center' }}>
            <div style={{ color: 'var(--text-muted)', marginBottom: '1rem' }}>
              <Search size={48} style={{ opacity: 0.2 }} />
            </div>
            <h3 style={{ color: 'white', marginBottom: '0.5rem' }}>No books found</h3>
            <p style={{ color: 'var(--text-muted)' }}>Try adjusting your search or add a new book to the collection.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default BookList;

