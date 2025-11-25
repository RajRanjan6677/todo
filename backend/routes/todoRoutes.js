const express = require('express')
const pool = require('../db')
const { authenticate } = require('../middleware/authMiddleware')

const router = express.Router()

router.use(authenticate)

router.get('/', async (req, res) => {
  try {
    const [todos] = await pool.query(
      `SELECT id, title, description, is_completed AS isCompleted, created_at AS createdAt, updated_at AS updatedAt
       FROM todos WHERE user_id = :userId ORDER BY created_at DESC`,
      { userId: req.user.id },
    )
    return res.json(todos)
  } catch (error) {
    console.error('Fetch todos error', error)
    return res.status(500).json({ message: 'Failed to fetch todos' })
  }
})

router.post('/', async (req, res) => {
  const { title, description = '' } = req.body
  if (!title) {
    return res.status(400).json({ message: 'Title is required' })
  }

  try {
    const [result] = await pool.query(
      'INSERT INTO todos (user_id, title, description) VALUES (:userId, :title, :description)',
      { userId: req.user.id, title, description },
    )

    const [rows] = await pool.query(
      `SELECT id, title, description, is_completed AS isCompleted, created_at AS createdAt, updated_at AS updatedAt
       FROM todos WHERE id = :id`,
      { id: result.insertId },
    )

    return res.status(201).json(rows[0])
  } catch (error) {
    console.error('Create todo error', error)
    return res.status(500).json({ message: 'Failed to create todo' })
  }
})

router.put('/:id', async (req, res) => {
  const todoId = Number(req.params.id)
  const { title, description, isCompleted } = req.body

  if (!title && !description && typeof isCompleted !== 'boolean') {
    return res.status(400).json({ message: 'Nothing to update' })
  }

  try {
    const fields = []
    const params = { todoId, userId: req.user.id }

    if (title !== undefined) {
      fields.push('title = :title')
      params.title = title
    }
    if (description !== undefined) {
      fields.push('description = :description')
      params.description = description
    }
    if (typeof isCompleted === 'boolean') {
      fields.push('is_completed = :isCompleted')
      params.isCompleted = isCompleted ? 1 : 0
    }

    if (fields.length === 0) {
      return res.status(400).json({ message: 'Nothing to update' })
    }

    const [result] = await pool.query(
      `UPDATE todos SET ${fields.join(', ')} WHERE id = :todoId AND user_id = :userId`,
      params,
    )

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Todo not found' })
    }

    const [rows] = await pool.query(
      `SELECT id, title, description, is_completed AS isCompleted, created_at AS createdAt, updated_at AS updatedAt
       FROM todos WHERE id = :todoId`,
      { todoId },
    )

    return res.json(rows[0])
  } catch (error) {
    console.error('Update todo error', error)
    return res.status(500).json({ message: 'Failed to update todo' })
  }
})

router.delete('/:id', async (req, res) => {
  const todoId = Number(req.params.id)

  try {
    const [result] = await pool.query(
      'DELETE FROM todos WHERE id = :todoId AND user_id = :userId',
      { todoId, userId: req.user.id },
    )

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Todo not found' })
    }

    return res.status(204).send()
  } catch (error) {
    console.error('Delete todo error', error)
    return res.status(500).json({ message: 'Failed to delete todo' })
  }
})

module.exports = router

