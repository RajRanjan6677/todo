import { useMemo, useState } from 'react'

const EMPTY_TODO = { title: '', description: '' }

function TodoManager({ todos, onCreate, onUpdate, onDelete, busy }) {
  const [draft, setDraft] = useState(EMPTY_TODO)
  const [editingId, setEditingId] = useState(null)
  const [error, setError] = useState('')

  const completedCount = useMemo(() => todos.filter((todo) => todo.isCompleted).length, [todos])

  const handleChange = (event) => {
    const { name, value } = event.target
    setDraft((prev) => ({ ...prev, [name]: value }))
  }

  const startEdit = (todo) => {
    setEditingId(todo.id)
    setDraft({
      title: todo.title,
      description: todo.description || '',
    })
  }

  const resetForm = () => {
    setEditingId(null)
    setDraft(EMPTY_TODO)
    setError('')
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    if (!draft.title.trim()) {
      setError('Title is required')
      return
    }

    setError('')
    try {
      if (editingId) {
        await onUpdate(editingId, {
          title: draft.title.trim(),
          description: draft.description.trim(),
        })
      } else {
        await onCreate({
          title: draft.title.trim(),
          description: draft.description.trim(),
        })
      }
      resetForm()
    } catch (err) {
      setError(err.message)
    }
  }

  const handleToggle = async (todo) => {
    try {
      await onUpdate(todo.id, { isCompleted: !todo.isCompleted })
    } catch (err) {
      setError(err.message)
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this task?')) {
      return
    }
    try {
      await onDelete(id)
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <section className="panel">
      <header className="panel-header">
        <div>
          <h2>Your tasks</h2>
          <p>
            {todos.length === 0
              ? 'No tasks yet — add your first one below.'
              : `${completedCount} of ${todos.length} completed`}
          </p>
        </div>
      </header>

      <form className="todo-form" onSubmit={handleSubmit}>
        <label className="form-field">
          <span>Title</span>
          <input
            type="text"
            name="title"
            placeholder="Add a task title"
            value={draft.title}
            onChange={handleChange}
            disabled={busy}
          />
        </label>

        <label className="form-field">
          <span>Description</span>
          <textarea
            name="description"
            placeholder="Optional details"
            rows={3}
            value={draft.description}
            onChange={handleChange}
            disabled={busy}
          />
        </label>

        {error && <p className="form-error">{error}</p>}

        <div className="form-actions">
          {editingId && (
            <button type="button" className="secondary-button" onClick={resetForm} disabled={busy}>
              Cancel
            </button>
          )}
          <button className="primary-button" type="submit" disabled={busy}>
            {editingId ? 'Update task' : 'Add task'}
          </button>
        </div>
      </form>

      <ul className="todo-list">
        {todos.map((todo) => (
          <li key={todo.id} className={`todo-item ${todo.isCompleted ? 'todo-completed' : ''}`}>
            <div className="todo-main">
              <input
                type="checkbox"
                checked={todo.isCompleted}
                onChange={() => handleToggle(todo)}
                aria-label="Toggle completed"
              />
              <div>
                <p className="todo-title">{todo.title}</p>
                {todo.description && <p className="todo-description">{todo.description}</p>}
                <p className="todo-meta">
                  Created {new Date(todo.createdAt).toLocaleDateString()}{' '}
                  {todo.updatedAt !== todo.createdAt && '(edited)'}
                </p>
              </div>
            </div>
            <div className="todo-actions">
              <button type="button" onClick={() => startEdit(todo)}>
                Edit
              </button>
              <button type="button" className="danger" onClick={() => handleDelete(todo.id)}>
                Delete
              </button>
            </div>
          </li>
        ))}
        {todos.length === 0 && <li className="todo-empty">You have no tasks yet.</li>}
      </ul>
    </section>
  )
}

export default TodoManager

