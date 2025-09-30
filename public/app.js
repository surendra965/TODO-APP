
document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('todo-form');
  const input = document.getElementById('todo-input');
  const list = document.getElementById('todo-list');

  async function loadTodos() {
    const res = await fetch('/api/todos');
    const todos = await res.json();
    list.innerHTML = todos.map(t => `
      <li data-id="${t.id}" data-done="${t.done}">
        <span class="${t.done ? 'done' : ''}">${escapeHtml(t.task)}</span>
        <div>
          <button class="small done-btn">${t.done ? 'Undo' : 'Done'}</button>
          <button class="small del-btn">Delete</button>
        </div>
      </li>
    `).join('');
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const task = input.value.trim();
    if (!task) return;
    await fetch('/api/todos', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({ task })
    });
    input.value = '';
    loadTodos();
  });

  list.addEventListener('click', async (e) => {
    const li = e.target.closest('li');
    if (!li) return;
    const id = li.dataset.id;
    if (e.target.classList.contains('del-btn')) {
      await fetch(`/api/todos/${id}`, { method: 'DELETE' });
      loadTodos();
      return;
    }
    if (e.target.classList.contains('done-btn')) {
      const currentDone = li.dataset.done === 'true';
      await fetch(`/api/todos/${id}`, {
        method: 'PUT',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({ done: !currentDone })
      });
      loadTodos();
      return;
    }
  });

  function escapeHtml(str) {
    return str.replace(/[&<>"']/g, s => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[s]));
  }

  loadTodos();
});
