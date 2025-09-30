
const express = require('express');
const path = require('path');
const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// simple in-memory todos
let todos = [];

// API: get all todos
app.get('/api/todos', (req, res) => {
  res.json(todos);
});

// API: add todo
app.post('/api/todos', (req, res) => {
  const { task } = req.body;
  if (!task) return res.status(400).json({ error: 'Task required' });
  const todo = { id: Date.now(), task, done: false };
  todos.push(todo);
  res.status(201).json(todo);
});

// API: update todo (toggle done)
app.put('/api/todos/:id', (req, res) => {
  const id = Number(req.params.id);
  const found = todos.find(t => t.id === id);
  if (!found) return res.status(404).json({ error: 'Not found' });
  if (typeof req.body.done === 'boolean') found.done = req.body.done;
  res.json(found);
});

// API: delete todo
app.delete('/api/todos/:id', (req, res) => {
  const id = Number(req.params.id);
  const idx = todos.findIndex(t => t.id === id);
  if (idx === -1) return res.status(404).json({ error: 'Not found' });
  const deleted = todos.splice(idx, 1)[0];
  res.json(deleted);
});

// fallback to index.html for any other route (SPA-friendly)
app.get(/.*/, (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => console.log(`Server running: http://localhost:${PORT}`));
