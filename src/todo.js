const express = require('express')
const router = express.Router()
const db = require('./db')

// middleware
express.json()
express.urlencoded({ extended: true })

// add todo
router.post('/add', (req, res) => {
    const { title, desc, priority, dueDate } = req.body
    const { user_id } = req.session
    db.run('INSERT INTO todolist (title, description, due_date, priority, user_id) VALUES (?, ?, ?, ?, ?)', [title, desc, dueDate, priority, user_id], function(err) {
        if (err) {
            console.error(err)
            res.status(500).json({ success: false, message: 'Internal Server Error' })
        } else {
            res.status(200).json({ success: true, message: 'Todo added successfully', id: this.lastID, status: 'pending' })
        }
    })
})

// getAll todos
router.get('/get', (req, res) => {
    const { user_id } = req.session
    db.all('SELECT * FROM todolist WHERE user_id = ?', [user_id], (err, rows) => {
        if (err) {
            console.error(err)
            res.status(500).json({ success: false, message: 'Internal Server Error' })
        } else {
            if (rows.length > 0) {
                res.status(200).json({ success: true, rows })
            } else {
                res.status(200).json({ success: false, message: 'No todos found' })
            }
        }
    })
})

// edit todo
router.put('/edit', (req, res) => {
    const { id, title, desc, priority, dueDate, status } = req.body
    db.run('UPDATE todolist SET title = ?, description = ?, due_date = ?, priority = ?, status = ? WHERE id = ?', [title, desc, dueDate, priority, status, id], (err) => {
        if (err) {
            console.error(err)
            res.status(500).json({ success: false, message: 'Internal Server Error' })
        } else {
            res.status(200).json({ success: true, message: 'Todo updated successfully', status: status })
        }
    })
})

// remove todo
router.delete('/delete', (req, res) => {
    const id = req.body.todoId
    db.run('DELETE FROM todolist WHERE id = ?', [id], (err) => {
        if (err) {
            console.error(err)
            res.status(500).json({ success: false, message: 'Internal Server Error' })
        } else {
            res.status(200).json({ success: true, message: 'Todo deleted successfully' })
        }
    })
})

// status todo
router.put('/status-completed', (req, res) => {
    const { id, status } = req.body
    db.run('UPDATE todolist SET status = ? WHERE id = ?', [status, id], (err, rows) => {
        if (err) {
            console.error(err)
            res.status(500).json({ success: false, message: 'Internal Server Error' })
        } else {
            res.status(200).json({ success: true, message: 'Todo status updated successfully', status: status })
        }
    })
})

// -- TODO ADMIN --
// get all todos
router.get('/admin/all-todos', (req, res) => {
    db.all('SELECT * FROM todolist', (err, row) => {
        if (err) {
            console.error(err)
            res.status(500).json({ success: false, message: 'Internal Server Error' })
        } else {
            res.status(200).json({ success: true, row })
        }
    })
})
// delete todo by user_id
router.delete('/admin/delete-by-user', (req, res) => {
    const { user_id } = req.body
    db.run('DELETE FROM todolist WHERE user_id = ?', [user_id], (err) => {
        if (err) {
            console.error(err)
            res.status(500).json({ success: false, message: 'Internal Server Error' })
        } else {
            res.status(200).json({ success: true, message: 'Todos deleted successfully' })
        }
    })
})

module.exports = router