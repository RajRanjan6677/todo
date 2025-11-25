import { useState } from 'react'
import { authApi } from '../services/api'

const INITIAL_FORM = { name: '', email: '', password: '' }

function AuthPanel({ onSuccess }) {
  const [mode, setMode] = useState('login')
  const [form, setForm] = useState(INITIAL_FORM)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const isRegister = mode === 'register'

  const handleChange = (event) => {
    const { name, value } = event.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const toggleMode = () => {
    setMode((prev) => (prev === 'login' ? 'register' : 'login'))
    setForm(INITIAL_FORM)
    setError('')
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setLoading(true)
    setError('')

    const payload = {
      email: form.email.trim(),
      password: form.password.trim(),
    }

    if (isRegister) {
      payload.name = form.name.trim()
    }

    try {
      const action = isRegister ? authApi.register : authApi.login
      const result = await action(payload)
      onSuccess(result)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="panel">
      <div className="panel-header">
        <h2>{isRegister ? 'Create an account' : 'Welcome back'}</h2>
        <p>{isRegister ? 'Sign up to save and sync your tasks' : 'Login to access your tasks'}</p>
      </div>
      <form className="auth-form" onSubmit={handleSubmit}>
        {isRegister && (
          <label className="form-field">
            <span>Full name</span>
            <input
              type="text"
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="Enter your name"
              required
            />
          </label>
        )}

        <label className="form-field">
          <span>Email address</span>
          <input
            type="email"
            name="email"
            value={form.email}
            onChange={handleChange}
            placeholder="you@example.com"
            required
          />
        </label>

        <label className="form-field">
          <span>Password</span>
          <input
            type="password"
            name="password"
            value={form.password}
            onChange={handleChange}
            placeholder="••••••••"
            minLength={6}
            required
          />
        </label>

        {error && <p className="form-error">{error}</p>}

        <button className="primary-button" type="submit" disabled={loading}>
          {loading ? 'Please wait…' : isRegister ? 'Sign up' : 'Login'}
        </button>
      </form>

      <p className="form-switch">
        {isRegister ? 'Already have an account?' : "Don't have an account?"}{' '}
        <button type="button" onClick={toggleMode} className="link-button">
          {isRegister ? 'Login' : 'Sign up'}
        </button>
      </p>
    </section>
  )
}

export default AuthPanel

