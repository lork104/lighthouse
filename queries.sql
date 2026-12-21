-- 1. CREATE TABLE — створення таблиці користувачів
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  login TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  last_login DATETIME
);

-- 2. INSERT — додавання нового користувача (реєстрація)
INSERT INTO users (login, password_hash)
VALUES ('alex@example.com', 'hashed_password_123');

-- 3. SELECT — пошук користувача під час входу (перевірка)
SELECT id, login, password_hash
FROM users
WHERE login = 'alex@example.com';

-- Перегляд усіх користувачів
SELECT id, login, created_at, last_login FROM users;

-- 4. UPDATE — оновлення даних (наприклад, час останнього входу)
UPDATE users
SET last_login = CURRENT_TIMESTAMP
WHERE login = 'alex@example.com';

-- 5. DELETE — видалення користувача за логіном або id
DELETE FROM users
WHERE login = 'alex@example.com';