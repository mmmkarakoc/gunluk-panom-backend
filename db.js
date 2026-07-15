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
    due_date TEXT,
    FOREIGN KEY (user_id) REFERENCES users(id)
  )
`);

db.all("PRAGMA table_info(todos)", (err, columns) => {
  if (err) return console.error(err);
  const hasDueDate = columns.some((col) => col.name === 'due_date');
  if (!hasDueDate) {
    db.run('ALTER TABLE todos ADD COLUMN due_date TEXT', (err) => {
      if (err) console.error('due_date eklenemedi:', err);
      else console.log('due_date sütunu eklendi');
    });
  }
});

module.exports = db;