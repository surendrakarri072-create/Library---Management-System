import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import BookList from './pages/BookList';
import BookForm from './pages/BookForm';
import IssueBook from './pages/IssueBook';
import ReturnBook from './pages/ReturnBook';
import Landing from './pages/Landing';
import AdminLogin from './pages/AdminLogin';
import UserLogin from './pages/UserLogin';
import Dashboard from './pages/Dashboard';
import MemberList from './pages/MemberList';
import RequestManager from './pages/RequestManager';
import api from './api';

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUser = async () => {
      const token = localStorage.getItem('token');
      if (token) {
        try {
          const res = await api.get('auth/me/');
          setUser(res.data);
        } catch (err) {
          localStorage.removeItem('token');
        }
      }
      setLoading(false);
    };
    fetchUser();
  }, []);

  if (loading) return <div className="container">Loading...</div>;

  return (
    <Router>
      <div className={user ? "main-layout" : ""}>
        <Navbar user={user} setUser={setUser} />
        <main className={user ? "content-area" : ""}>
          <div className="container animate-fade-in">
            <Routes>
              <Route path="/login" element={user ? <Navigate to="/" /> : <Landing />} />
              <Route path="/login/admin" element={user ? <Navigate to="/" /> : <AdminLogin setUser={setUser} />} />
              <Route path="/login/user" element={user ? <Navigate to="/" /> : <UserLogin setUser={setUser} />} />
              <Route path="/" element={
                user ? (user.is_staff ? <Dashboard /> : <BookList user={user} />) : <Navigate to="/login" />
              } />
              <Route path="/books" element={user ? <BookList user={user} /> : <Navigate to="/login" />} />
              <Route path="/requests" element={user?.is_staff ? <RequestManager /> : <Navigate to="/" />} />
              <Route path="/members" element={user?.is_staff ? <MemberList /> : <Navigate to="/" />} />
              <Route path="/books/add" element={user?.is_staff ? <BookForm /> : <Navigate to="/" />} />
              <Route path="/books/edit/:id" element={user?.is_staff ? <BookForm /> : <Navigate to="/" />} />
              <Route path="/issue" element={user?.is_staff ? <IssueBook /> : <Navigate to="/" />} />
              <Route path="/return" element={user ? <ReturnBook user={user} /> : <Navigate to="/login" />} />
            </Routes>
          </div>
        </main>
      </div>
    </Router>
  );
}

export default App;
