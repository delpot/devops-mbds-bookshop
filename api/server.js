const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');
const { createClient } = require('redis');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

// Configuration PostgreSQL
const pool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgres://user:pass@db:5432/bookshop',
});

// Configuration Redis
const redis = createClient({
  url: process.env.REDIS_URL || 'redis://cache:6379',
});

redis.on('error', (err) => console.error('Redis error:', err));

(async () => {
  try {
    await redis.connect();
    console.log('Connected to Redis');
  } catch (err) {
    console.error('Failed to connect to Redis:', err);
  }
})();

// Routes

app.get('/', (req, res) => {
  res.json({ message: 'Bookshop API is running 📚' });
});

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.get('/books', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM books ORDER BY id DESC');
    res.json(result.rows);
  } catch (err) {
    console.error('Error fetching books:', err);
    res.status(500).json({ error: 'Database error' });
  }
});

app.post('/books', async (req, res) => {
  const { title, author } = req.body;
  if (!title || !author) {
    return res.status(400).json({ error: 'Title and author are required' });
  }
  try {
    const result = await pool.query(
      'INSERT INTO books (title, author) VALUES ($1, $2) RETURNING *',
      [title, author]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error('Error inserting book:', err);
    res.status(500).json({ error: 'Database error' });
  }
});

app.get('/stats', async (req, res) => {
  try {
    const count = await redis.get('books_count');
    res.json({ books_count: count || '0' });
  } catch (err) {
    console.error('Error fetching stats:', err);
    res.status(500).json({ error: 'Cache error' });
  }
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`API listening on port ${PORT}`);
});
