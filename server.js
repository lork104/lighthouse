const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const crypto = require('crypto');
const path = require('path');

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Підключаємо файл бази даних SQLite
const db = new sqlite3.Database(path.join(__dirname, 'database.sqlite'), (err) => {
  if (err) {
    console.error('Помилка підключення до БД:', err.message);
  } else {
    console.log('SQLite підключено: database.sqlite');
  }
});

// Створюємо таблицю users під час запуску сервера (CREATE TABLE)
db.run(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    login TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    last_login DATETIME
  )
`);

// Хешування пароля вбудованим модулем crypto
function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

// Перевірка введеного пароля з хешем у базі
function verifyPassword(password, storedHash) {
  const [salt, key] = storedHash.split(':');
  const hashBuffer = crypto.scryptSync(password, salt, 64);
  const keyBuffer = Buffer.from(key, 'hex');
  return crypto.timingSafeEqual(hashBuffer, keyBuffer);
}

// Реєстрація: запис нового користувача до таблиці (INSERT)
app.post('/api/register', (req, res) => {
  const { login, password } = req.body;

  if (!login || !password || password.length < 4) {
    return res.status(400).json({ error: 'Login and password (min 4 chars) are required.' });
  }

  const passwordHash = hashPassword(password);

  db.run(
    'INSERT INTO users (login, password_hash) VALUES (?, ?)',
    [login.trim(), passwordHash],
    function (err) {
      if (err) {
        if (err.message.includes('UNIQUE')) {
          return res.status(409).json({ error: 'This user already exists. Please sign in.' });
        }
        return res.status(500).json({ error: 'Database error.' });
      }
      res.status(201).json({
        message: `Account "${login.trim()}" created! Now you can Sign in.`,
        id: this.lastID,
      });
    }
  );
});

// Вхід: перевірка користувача в таблиці (SELECT + UPDATE)
app.post('/api/login', (req, res) => {
  const { login, password } = req.body;

  if (!login || !password) {
    return res.status(400).json({ error: 'Please enter both login and password.' });
  }

  db.get(
    'SELECT id, login, password_hash FROM users WHERE login = ?',
    [login.trim()],
    (err, user) => {
      if (err) {
        return res.status(500).json({ error: 'Database error.' });
      }
      if (!user || !verifyPassword(password, user.password_hash)) {
        return res.status(401).json({ error: 'Invalid login or password.' });
      }

      // Оновлюємо час останнього входу (UPDATE)
      db.run('UPDATE users SET last_login = CURRENT_TIMESTAMP WHERE id = ?', [user.id]);

      res.json({ message: `Welcome back, ${user.login}!` });
    }
  );
});

// Перегляд списку користувачів без паролів (зручно для перевірки)
app.get('/api/users', (req, res) => {
  db.all('SELECT id, login, created_at, last_login FROM users', [], (err, rows) => {
    if (err) return res.status(500).json({ error: 'Database error.' });
    res.json(rows);
  });
});

app.listen(PORT, () => {
  console.log(`Сервер запущено: http://localhost:${PORT}`);
});