-- Users (auth)
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT UNIQUE NOT NULL,
  role TEXT NOT NULL CHECK(role IN ('owner','admin','staff')),
  pass_hash TEXT NOT NULL
);

-- Accounts (multi-tenant)
CREATE TABLE IF NOT EXISTS accounts (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL
);

-- Map users to accounts (user can belong to one or more accounts)
CREATE TABLE IF NOT EXISTS user_accounts (
  user_id INTEGER NOT NULL,
  account_id TEXT NOT NULL,
  PRIMARY KEY (user_id, account_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (account_id) REFERENCES accounts(id) ON DELETE CASCADE
);

-- Core data tables (scoped by account_id)
CREATE TABLE IF NOT EXISTS clients (
  id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL,
  first TEXT,
  last TEXT,
  phone TEXT,
  gender TEXT,
  referrals TEXT, -- JSON
  note TEXT,
  joined TEXT,
  FOREIGN KEY (account_id) REFERENCES accounts(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS items (
  id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL,
  name TEXT,
  price_usd REAL DEFAULT 0,
  stock INTEGER DEFAULT 0,
  FOREIGN KEY (account_id) REFERENCES accounts(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS packages (
  id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL,
  name TEXT,
  price REAL DEFAULT 0,
  currency TEXT CHECK(currency IN ('USD','LBP')),
  start TEXT,
  end TEXT,
  duration_days INTEGER,
  FOREIGN KEY (account_id) REFERENCES accounts(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS subs (
  id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL,
  client_id TEXT NOT NULL,
  package_id TEXT NOT NULL,
  start TEXT,
  end TEXT,
  FOREIGN KEY (account_id) REFERENCES accounts(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS sales (
  id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL,
  date TEXT,
  time TEXT,
  type TEXT,
  name TEXT,
  client_id TEXT,
  client_name TEXT,
  qty INTEGER,
  amount_usd REAL,
  staff TEXT,
  fx REAL,
  FOREIGN KEY (account_id) REFERENCES accounts(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS debts (
  id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL,
  client_id TEXT,
  client_name TEXT,
  amount_lbp INTEGER,
  currency TEXT,
  date TEXT,
  time TEXT,
  items TEXT, -- JSON array of {name,qty,price,total}
  paid INTEGER DEFAULT 0,
  FOREIGN KEY (account_id) REFERENCES accounts(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS expenses (
  id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL,
  amount REAL,
  currency TEXT,
  description TEXT,
  date TEXT,
  time TEXT,
  FOREIGN KEY (account_id) REFERENCES accounts(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS gym_sheet (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  account_id TEXT NOT NULL,
  day TEXT NOT NULL,
  client_id TEXT NOT NULL,
  FOREIGN KEY (account_id) REFERENCES accounts(id) ON DELETE CASCADE
);
