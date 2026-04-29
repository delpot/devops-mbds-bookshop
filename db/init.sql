CREATE TABLE IF NOT EXISTS books (
  id SERIAL PRIMARY KEY,
  title TEXT NOT NULL,
  author TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO books (title, author) VALUES
  ('Le Petit Prince', 'Antoine de Saint-Exupéry'),
  ('1984', 'George Orwell'),
  ('Le Seigneur des Anneaux', 'J.R.R. Tolkien'),
  ('Notre-Dame de Paris', 'Victor Hugo'),
  ('L''Étranger', 'Albert Camus'),
  ('Les Misérables', 'Victor Hugo'),
  ('Cent ans de solitude', 'Gabriel García Márquez'),
  ('Fahrenheit 451', 'Ray Bradbury'),
  ('Le Comte de Monte-Cristo', 'Alexandre Dumas'),
  ('Madame Bovary', 'Gustave Flaubert');
