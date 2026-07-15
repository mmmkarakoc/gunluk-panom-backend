const sqlite3 = require('sqlite3').verbose();

const db = new sqlite3.Database('./kullanicilar.db', (err) => {
  if (err) {
    console.error('Veritabanı hatası:', err);
  } else {
    console.log('Veritabanına bağlanıldı');
  }
});

db.run(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL
  )
`);

db.run(`
  CREATE TABLE IF NOT EXISTS todos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    text TEXT NOT NULL,
    done INTEGER DEFAULT 0,
    FOREIGN KEY (user_id) REFERENCES users(id)
  )
`);

module.exports = db;