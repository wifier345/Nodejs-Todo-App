const path = require('path')
const sqlite3 = require('sqlite3').verbose()
const bcrypt = require('bcrypt')

// init db
const db = new sqlite3.Database(path.resolve(__dirname, '..', 'db', 'database.db'), sqlite3.OPEN_READWRITE, (err) => {
    if (err) return console.error(err.message)
    console.log('Connected to database')
    // create table users
    db.run('CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY AUTOINCREMENT, username TEXT NOT NULL UNIQUE, email TEXT NOT NULL UNIQUE, password TEXT NOT NULL, role TEXT DEFAULT "user", created_at DATETIME DEFAULT CURRENT_TIMESTAMP)', (err) => {
        if (err) return console.error(err.message)
        console.log('Table users created successfully')
        // insert admin user
        const adminPassword = bcrypt.hashSync('admin123', 10);
        db.run(`INSERT OR IGNORE INTO users (username, email, password, role) 
                VALUES ('admin', 'admin@example.com', ?, 'admin')`, [adminPassword], (err) => {
            if (err) return console.error(err.message)
            console.log('Admin inserted successfully')
        })
    })
    // create table todolist
    db.run('CREATE TABLE IF NOT EXISTS todolist (id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT NOT NULL, description TEXT, due_date TEXT, priority INTEGER, status TEXT DEFAULT "pending", created_at DATETIME DEFAULT CURRENT_TIMESTAMP, user_id INTEGER NOT NULL, FOREIGN KEY (user_id) REFERENCES users (id))', (err) => {
        if (err) return console.error(err.message)
        console.log('Table todolist created successfully')
    })
    // delete all data in table todolist
    // db.run('DELETE FROM todolist', (err) => {
    //     if (err) return console.error(err.message)
    //     console.log('All data in table todolist deleted successfully')
    // })
})

// export db
module.exports = db