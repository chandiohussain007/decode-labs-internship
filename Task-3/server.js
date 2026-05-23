const express = require('express');
const Database = require('better-sqlite3');
const cors = require('cors');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());

// Initialise SQLite database (creates file if missing)
const dbPath = path.join(__dirname, 'data.db');
const db = new Database(dbPath);

// Ensure the items table exists
db.exec(`
  CREATE TABLE IF NOT EXISTS items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    description TEXT,
    created_at TEXT DEFAULT (datetime('now'))
  );
`);

// ---------- CRUD Endpoints ---------- //

// Create a new item
app.post('/items', (req, res) => {
  const { name, description } = req.body;
  if (!name) return res.status(400).json({ error: 'Name is required' });
  const stmt = db.prepare('INSERT INTO items (name, description) VALUES (?, ?)');
  const info = stmt.run(name, description || null);
  const newItem = db.prepare('SELECT * FROM items WHERE id = ?').get(info.lastInsertRowid);
  res.status(201).json(newItem);
});

// Retrieve all items
app.get('/items', (req, res) => {
  const rows = db.prepare('SELECT * FROM items ORDER BY id DESC').all();
  res.json(rows);
});

// Retrieve a single item by id
app.get('/items/:id', (req, res) => {
  const row = db.prepare('SELECT * FROM items WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Not found' });
  res.json(row);
});

// Update an existing item
app.put('/items/:id', (req, res) => {
  const { name, description } = req.body;
  const stmt = db.prepare('UPDATE items SET name = ?, description = ? WHERE id = ?');
  const info = stmt.run(name, description, req.params.id);
  if (info.changes === 0) return res.status(404).json({ error: 'Not found' });
  const updated = db.prepare('SELECT * FROM items WHERE id = ?').get(req.params.id);
  res.json(updated);
});

// Delete an item
app.delete('/items/:id', (req, res) => {
  const stmt = db.prepare('DELETE FROM items WHERE id = ?');
  const info = stmt.run(req.params.id);
  if (info.changes === 0) return res.status(404).json({ error: 'Not found' });
  res.status(204).end();
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`Task‑3 API listening on http://localhost:${PORT}`));
