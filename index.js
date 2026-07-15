const express = require('express');
const cors = require('cors');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const db = require('./db');
const verifyToken = require('./auth');

const app = express();
app.use(cors());
app.use(express.json());

const SECRET_KEY = 'bu-cok-gizli-bir-anahtar-degistir';

app.get('/', (req, res) => {
  res.send('Backend çalışıyor!');
});

app.post('/register', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email ve şifre zorunlu' });
  }

  try {
    const hashedPassword = await bcrypt.hash(password, 10);

    db.run(
      'INSERT INTO users (email, password) VALUES (?, ?)',
      [email, hashedPassword],
      function (err) {
        if (err) {
          return res.status(400).json({ error: 'Bu email zaten kayıtlı' });
        }
        res.json({ message: 'Kayıt başarılı', userId: this.lastID });
      }
    );
  } catch (err) {
    res.status(500).json({ error: 'Sunucu hatası' });
  }
});

app.post('/login', (req, res) => {
  const { email, password } = req.body;

  db.get('SELECT * FROM users WHERE email = ?', [email], async (err, user) => {
    if (err || !user) {
      return res.status(400).json({ error: 'Email veya şifre yanlış' });
    }

    const isValid = await bcrypt.compare(password, user.password);

    if (!isValid) {
      return res.status(400).json({ error: 'Email veya şifre yanlış' });
    }

    const token = jwt.sign({ userId: user.id, email: user.email }, SECRET_KEY, {
      expiresIn: '1h',
    });

    res.json({ message: 'Giriş başarılı', token });
  });
});

// Görevleri listele (sadece giriş yapan kullanıcının kendi görevleri)
app.get('/todos', verifyToken, (req, res) => {
  db.all('SELECT * FROM todos WHERE user_id = ?', [req.userId], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: 'Görevler alınamadı' });
    }
    res.json(rows);
  });
});

// Yeni görev ekle
app.post('/todos', verifyToken, (req, res) => {
  const { text } = req.body;

  if (!text) {
    return res.status(400).json({ error: 'Görev metni zorunlu' });
  }

  db.run(
    'INSERT INTO todos (user_id, text, done) VALUES (?, ?, 0)',
    [req.userId, text],
    function (err) {
      if (err) {
        return res.status(500).json({ error: 'Görev eklenemedi' });
      }
      res.json({ id: this.lastID, user_id: req.userId, text, done: 0 });
    }
  );
});

// Görevi tamamlandı/tamamlanmadı yap
app.put('/todos/:id', verifyToken, (req, res) => {
  const { done } = req.body;

  db.run(
    'UPDATE todos SET done = ? WHERE id = ? AND user_id = ?',
    [done ? 1 : 0, req.params.id, req.userId],
    function (err) {
      if (err) {
        return res.status(500).json({ error: 'Görev güncellenemedi' });
      }
      res.json({ message: 'Güncellendi' });
    }
  );
});

// Görev sil
app.delete('/todos/:id', verifyToken, (req, res) => {
  db.run(
    'DELETE FROM todos WHERE id = ? AND user_id = ?',
    [req.params.id, req.userId],
    function (err) {
      if (err) {
        return res.status(500).json({ error: 'Görev silinemedi' });
      }
      res.json({ message: 'Silindi' });
    }
  );
});

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Sunucu http://localhost:${PORT} adresinde çalışıyor`);
});