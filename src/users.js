const express = require('express')
const bcrypt = require('bcrypt')
const router = express.Router()
const db = require('./db')

// middleware
express.json()
express.urlencoded({ extended: true })

// -- USER ADMIN --
// get all users
router.get('/admin/all-users', (req, res) => {
    db.all('SELECT * FROM users', (err, row) => {
        if (err) {
            console.error(err)
            res.status(500).json({ success: false, message: 'Internal Server Error' })
        } else {
            res.status(200).json({ success: true, row })
        }
    })
})
// add user
router.post('/admin/add', (req, res) => {
    const { username, email, password, role } = req.body
    bcrypt.hash(password, 10, (err, hash) => {
        if (err) {
            console.error(err)
            res.status(500).json({ success: false, message: 'Internal Server Error' })
        }
        db.run('INSERT INTO users (username, email, password, role) VALUES (?, ?, ?, ?)', [username, email, hash, role], (err) => {
            if (err) {
                console.error(err)
                res.status(500).json({ success: false, message: 'Internal Server Error' })
            } else {
                res.status(200).json({ success: true, message: 'User added successfully' })
            }
        })
    })
})
// edit user
router.put('/admin/edit', (req, res) => {
    const { id, username, email, password, role } = req.body
    bcrypt.hash(password, 10, (err, hash) => {
        if (err) {
            console.error(err)
            res.status(500).json({ success: false, message: 'Internal Server Error' })
        }
        db.run('UPDATE users SET username = ?, email = ?, password = ?, role = ? WHERE id = ?', [username, email, hash, role, id], (err) => {
            if (err) {
                console.error(err)
                res.status(500).json({ success: false, message: 'Internal Server Error' })
            } else {
                res.status(200).json({ success: true, message: 'User updated successfully' })
            }
        })
    })
})
// edit role user
router.put('/admin/edit-role', (req, res) => {
    const { id, role } = req.body
    db.run('UPDATE users SET role = ? WHERE id = ?', [role, id], (err) => {
        if (err) {
            console.error(err)
            res.status(500).json({ success: false, message: 'Internal Server Error' })
        } else {
            res.status(200).json({ success: true, message: 'User role updated successfully' })
        }
    })
})
// delete user
router.delete('/admin/delete', (req, res) => {
    const { id } = req.body
    db.run('DELETE FROM users WHERE id = ?', [id], (err) => {
        if (err) {
            console.error(err)
            res.status(500).json({ success: false, message: 'Internal Server Error' })
        } else {
            res.status(200).json({ success: true, message: 'User deleted successfully' })
        }
    })
})

module.exports = router