import { useEffect, useState } from 'react'
import AuthPanel from './components/AuthPanel'
import TodoManager from './components/TodoManager'
import { todoApi } from './services/api'
import './index.css'

const STORAGE_KEY = 'todo_auth'

function App() {
  const [user, setUser] = useState(null)
  const [token, setToken] = useState('')
  const [todos, setTodos] = useState([])
  const [loading, setLoading] = useState(false)
  const [globalMessage, setGlobalMessage] = useState('')
  const [globalError, setGlobalError] = useState('')
  const [initialising, setInitialising] = useState(true)

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored) {
      try {
        const parsed = JSON.parse(stored)
        setUser(parsed.user)
        setToken(parsed.token)
      } catch (error) {
        console.error('Failed to parse auth storage', error)
      }
    }
    setInitialising(false)
  }, [])

  useEffect(() => {
    if (!token) {
      setTodos([])
      return
    }
    fetchTodos()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token])

  const fetchTodos = async () => {
    setLoading(true)
    setGlobalError('')
    try {
      const data = await todoApi.list(token)
      setTodos(data)
    } catch (error) {
      setGlobalError(error.message)
    } finally {
      setLoading(false)
    }
  }

  const handleAuthSuccess = ({ user: newUser, token: newToken }) => {
    setUser(newUser)
    setToken(newToken)
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ user: newUser, token: newToken }))
    setGlobalMessage('Signed in successfully')
  }

  const logout = () => {
    setUser(null)
    setToken('')
    setTodos([])
    localStorage.removeItem(STORAGE_KEY)
  }

  const handleCreateTodo = async (payload) => {
    setGlobalError('')
    try {
      const newTodo = await todoApi.create(payload, token)
      setTodos((prev) => [newTodo, ...prev])
      setGlobalMessage('Task created')
    } catch (error) {
      setGlobalError(error.message)
      throw error
    }
  }

  const handleUpdateTodo = async (id, payload) => {
    setGlobalError('')
    try {
      const updated = await todoApi.update(id, payload, token)
      setTodos((prev) => prev.map((todo) => (todo.id === id ? updated : todo)))
      setGlobalMessage('Task updated')
    } catch (error) {
      setGlobalError(error.message)
      throw error
    }
  }

  const handleDeleteTodo = async (id) => {
    setGlobalError('')
    try {
      await todoApi.remove(id, token)
      setTodos((prev) => prev.filter((todo) => todo.id !== id))
      setGlobalMessage('Task deleted')
    } catch (error) {
      setGlobalError(error.message)
      throw error
    }
  }

  if (initialising) {
    return (
      <div className="app-shell">
        <main className="app-main">
          <p>Loading…</p>
        </main>
      </div>
    )
  }

  return (
    <div className="app-shell">
      <header className="app-header">
        <div>
          <h1>Task Manager</h1>
          <p>Track your todos across devices.</p>
        </div>
        {user && (
          <div className="user-chip">
            <span>{user.name || user.email}</span>
            <button type="button" onClick={logout}>
              Logout
            </button>
          </div>
        )}
      </header>

      {(globalError || globalMessage) && (
        <div className={`banner ${globalError ? 'banner-error' : 'banner-success'}`}>
          <p>{globalError || globalMessage}</p>
          <button type="button" onClick={() => (globalError ? setGlobalError('') : setGlobalMessage(''))}>
            ×
          </button>
        </div>
      )}

      <main className="app-main">
        {user ? (
          <TodoManager
            todos={todos}
            onCreate={handleCreateTodo}
            onUpdate={handleUpdateTodo}
            onDelete={handleDeleteTodo}
            busy={loading}
          />
        ) : (
          <AuthPanel onSuccess={handleAuthSuccess} />
        )}
      </main>
    </div>
  )
}

export default App
