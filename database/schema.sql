CREATE TABLE IF NOT EXISTS menu_items (
  position INTEGER PRIMARY KEY AUTOINCREMENT,
  id TEXT NOT NULL UNIQUE,
  product_name TEXT NOT NULL CHECK (product_name <> ''),
  description TEXT NOT NULL,
  price REAL NOT NULL CHECK (price > 0),
  category TEXT NOT NULL CHECK (category <> ''),
  is_available INTEGER NOT NULL CHECK (is_available IN (0, 1)),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
) STRICT;
