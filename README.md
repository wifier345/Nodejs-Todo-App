# Todo App Project

adalah seubah project yang saya buat setelah saya menyelesaikan materi belajar Node.Js saya. Mungkin bisa dilihat di bagian frontend dari project ini, *kebanyakan* menggunakan AI untuk membuat UI dari project saya lebih menarik. Tapi untuk bagian backend dari project ini saya kerjakan secar mandiri.

---

## Fitur

- [x] CRUD Todo
- [x] Authentication
- [x] Authorization
- [x] Pagination
- [x] Sorting
- [x] Searching

---

## Teknologi yang digunakan

- [Node.js](https://nodejs.org/en)
- [Express.js](https://expressjs.com/)
- [SQLite3](https://www.sqlite.org/index.html)
- [Bcrypt](https://www.npmjs.com/package/bcrypt)
- [Nodemon](https://www.npmjs.com/package/nodemon)
- [EJS](https://ejs.co/)

---

## Project Structure

```
TodoApp
├───node_modules
├───db
│   └───database.db
├───logs
│   └───access.log
├───public
│   ├───css
│   │   ├───style.css
│   │   ├───home.css
│   │   └───admin.css
│   └───js
│       ├───home.js
│       ├───admin.js
│       └───register.js
├───src
│   ├───db.js
│   ├───server.js
│   ├───todo.js
│   └───users.js
├───views
│   ├───adminhome.ejs
│   ├───home.ejs
│   ├───login.ejs
│   └───register.ejs
├───package-lock.json
├───package.json
└───README.md
```
___
## Installasi

1. Clone repository ini
2. Install dependency dengan menjalankan perintah `npm install`
3. Jalankan server dengan menjalankan perintah `npm start` atau `npm run dev`
4. Buka browser dan akses `http://localhost:3000`
5. Login dengan **username** dan **password**
    - **username**: admin
    - **password**: admin123
___
## Author
* saya sendiri
