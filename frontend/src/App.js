import React, { useState, useEffect } from 'react';

function App() {
  const [books, setBooks] = useState([]);
  const [stats, setStats] = useState(null);
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [error, setError] = useState(null);

  // En production (avec nginx), l'API est appelée via /api/* (proxy nginx)
  // En dev, on utilise le proxy de package.json
  const API_BASE = '/api';

  const fetchBooks = async () => {
    try {
      const res = await fetch(`${API_BASE}/books`);
      if (!res.ok) throw new Error('Failed to fetch books');
      const data = await res.json();
      setBooks(data);
      setError(null);
    } catch (err) {
      setError(err.message);
    }
  };

  const fetchStats = async () => {
    try {
      const res = await fetch(`${API_BASE}/stats`);
      if (!res.ok) throw new Error('Failed to fetch stats');
      const data = await res.json();
      setStats(data);
    } catch (err) {
      console.error('Stats error:', err);
    }
  };

  useEffect(() => {
    fetchBooks();
    fetchStats();
    const interval = setInterval(fetchStats, 5000);
    return () => clearInterval(interval);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title || !author) return;
    try {
      const res = await fetch(`${API_BASE}/books`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, author }),
      });
      if (!res.ok) throw new Error('Failed to add book');
      setTitle('');
      setAuthor('');
      fetchBooks();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div style={{ fontFamily: 'system-ui, sans-serif', maxWidth: 700, margin: '40px auto', padding: 20 }}>
      <h1>📚 Bookshop</h1>

      {stats && (
        <div style={{ background: '#eef', padding: 10, borderRadius: 6, marginBottom: 20 }}>
          📊 Compteur (mis à jour par le worker) : <strong>{stats.books_count}</strong>
        </div>
      )}

      {error && (
        <div style={{ background: '#fee', padding: 10, borderRadius: 6, marginBottom: 20, color: '#c00' }}>
          ⚠️ {error}
        </div>
      )}

      <h2>Ajouter un livre</h2>
      <form onSubmit={handleSubmit} style={{ marginBottom: 30 }}>
        <input
          type="text"
          placeholder="Titre"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          style={{ padding: 8, marginRight: 8, width: 200 }}
        />
        <input
          type="text"
          placeholder="Auteur"
          value={author}
          onChange={(e) => setAuthor(e.target.value)}
          style={{ padding: 8, marginRight: 8, width: 200 }}
        />
        <button type="submit" style={{ padding: '8px 16px', cursor: 'pointer' }}>
          Ajouter
        </button>
      </form>

      <h2>Livres ({books.length})</h2>
      <ul>
        {books.map((book) => (
          <li key={book.id} style={{ marginBottom: 8 }}>
            <strong>{book.title}</strong> — {book.author}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default App;
