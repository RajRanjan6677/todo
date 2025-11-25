const express = require('express')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const pool = require('../db')

const router = express.Router()

const TOKEN_EXPIRY = '4h'

function createToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email, name: user.name },
    process.env.JWT_SECRET || 'dev_secret',
    { expiresIn: TOKEN_EXPIRY },
  )
}

router.post('/register', async (req, res) => {
  const { name, email, password } = req.body

  if (!name || !email || !password) {
    return res.status(400).json({ message: 'Name, email and password are required' })
  }

  try {
    const [existing] = await pool.query('SELECT id FROM users WHERE email = :email', { email })
    if (existing.length > 0) {
      return res.status(409).json({ message: 'Email already registered' })
    }

    const passwordHash = await bcrypt.hash(password, 10)
    const [result] = await pool.query(
      'INSERT INTO users (name, email, password_hash) VALUES (:name, :email, :passwordHash)',
      { name, email, passwordHash },
    )

    const user = { id: result.insertId, name, email }
    const token = createToken(user)

    return res.status(201).json({ user, token })
  } catch (error) {
    console.error('Register error', error)
    return res.status(500).json({ message: 'Failed to create account' })
  }
})

router.post('/login', async (req, res) => {
  const { email, password } = req.body

  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required' })
  }

  try {
    const [rows] = await pool.query('SELECT * FROM users WHERE email = :email', { email })
    if (rows.length === 0) {
      return res.status(401).json({ message: 'Invalid credentials' })
    }

    const user = rows[0]
    const match = await bcrypt.compare(password, user.password_hash)
    if (!match) {
      return res.status(401).json({ message: 'Invalid credentials' })
    }

    const safeUser = { id: user.id, name: user.name, email: user.email }
    const token = createToken(safeUser)
    return res.json({ user: safeUser, token })
  } catch (error) {
    console.error('Login error', error)
    return res.status(500).json({ message: 'Failed to login' })
  }
})

module.exports = router

