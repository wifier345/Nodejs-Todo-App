const path = require('path')
const fs = require('fs')
const express = require('express')
const bodyParser = require('body-parser')
const bcrypt = require('bcrypt')
const session = require('express-session')
const morgan = require('morgan')
const db = require('./db')
const userRouter = require('./users')
const todoRouter = require('./todo')

// init var
const app = express()
const port = 3000

// session
app.use(session({
  secret: 'halosd', // ganti dengan string acak
  resave: false,
  saveUninitialized: true
}))

// -- MIDDLEWARES --
app.use(bodyParser.json())
app.use(bodyParser.urlencoded({ extended: true }))
// static files
app.use(express.static(path.resolve(__dirname, '..', 'public')))
// view engine
app.set('view engine', 'ejs')
// todo
app.use('/todo', todoRouter)
// users
app.use('/users', userRouter)
// logging
const accessLogStream = fs.createWriteStream(path.join(__dirname,'..','logs', 'access.log'), { flags: 'a' })
app.use(morgan('combined', { stream: accessLogStream }))

// -- ROUTES --
// login
app.get('/login', (req, res) => {
  res.render('login')
})

app.post('/login', (req, res) => {
  try {
    const { username, password} = req.body
    db.get('SELECT * FROM users WHERE username = ?', [username], (err, row) => {
      if (err) return console.error(err.message)
      if (row) {
        bcrypt.compare(password, row.password, (err, result) => {
          if (err) return console.error(err.message)
          if (result) {
            req.session.username = username
            req.session.user_id = row.id
            req.session.role = row.role
            req.session.loggedIn = true
            res.redirect('/')
          } else {
            res.send('password doesnt match')
          }
        })
      } else {
        res.send('username not found')
      }
    })
  } catch (error) {
    console.log(error)
  }
})

// register
app.get('/register', (req, res) => {
  res.render('register')
})

app.post('/register', (req, res) => {
  const { username, email, password } = req.body
  db.get('SELECT * FROM users WHERE username = ? OR email = ?', [username, email], (err, row) => {
    if (err) return console.error(err.message)
    if (row) {
      res.json({ success: false, message: 'Username or email already exists' })
    } else {
      bcrypt.hash(password, 10, (err, hash) => {
        if (err) return console.error(err.message)
        db.run('INSERT INTO users (username, email, password) VALUES (?, ?, ?)', [username, email, hash], (err) => {
          if (err) {
            return console.error(err.message)
          } else {
            console.log('User registered successfully')
            res.json({ success: true, redirect: '/login', message: 'Registration successful' })
          }
        })
      })
    }
  })
})

// home
app.get('/', (req, res) => {
  try {
    if (req.session.loggedIn) {
      if (req.session.role === 'admin') {
        res.render('adminhome', { 
          username: req.session.username,
          role: req.session.role,
          id: req.session.user_id })
      } else {
        res.render('home', { 
          username: req.session.username,
          role: req.session.role,
          id: req.session.user_id })
      }
    } else {
      res.redirect('/login')
    }
  } catch (error) {
    console.log(error)
  }
})

// logout
app.get('/logout', (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      return console.error(err.message)
    }
    res.redirect('/login')
  })
})

// start server
app.listen(port, () => {
  console.log(`Server listening at http://localhost:${port}`)
})