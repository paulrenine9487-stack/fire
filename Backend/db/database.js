const fs = require("node:fs");
const path = require("node:path");

function detectClient() {
  if (!process.env.DB_HOST) {
    return "sqlite";
  }
  const explicit = (process.env.DB_CLIENT || "").trim().toLowerCase();
  if (explicit === "postgres" || explicit === "postgresql" || explicit === "pg") {
    return "postgres";
  }
  if (explicit === "mysql") {
    return "mysql";
  }
  return String(process.env.DB_PORT || "") === "5432" ? "postgres" : "mysql";
}

const dbClient = detectClient();
let adapter = null;
let initialized = false;

function convertPlaceholdersToPg(sql) {
  let index = 0;
  return sql.replace(/\?/g, () => `$${++index}`);
}

function createSqliteAdapter() {
  const { DatabaseSync } = require("node:sqlite");
  const configuredPath = process.env.DB_PATH || path.join(__dirname, "fire.sqlite");
  const dbPath = path.isAbsolute(configuredPath)
    ? configuredPath
    : path.resolve(__dirname, "..", configuredPath);

  fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  const raw = new DatabaseSync(dbPath);
  raw.exec("PRAGMA foreign_keys = ON;");
  raw.exec("PRAGMA journal_mode = WAL;");

  const wrap = (conn) => ({
    client: "sqlite",
    location: dbPath,
    async all(sql, params = []) {
      return conn.prepare(sql).all(...params);
    },
    async get(sql, params = []) {
      return conn.prepare(sql).get(...params) || null;
    },
    async run(sql, params = []) {
      const res = conn.prepare(sql).run(...params);
      return {
        insertId: res.lastInsertRowid !== undefined ? Number(res.lastInsertRowid) : null,
        changes: Number(res.changes || 0)
      };
    },
    async exec(sql) {
      conn.exec(sql);
    },
    async transaction(fn) {
      conn.exec("BEGIN");
      try {
        const result = await fn(wrap(conn));
        conn.exec("COMMIT");
        return result;
      } catch (err) {
        conn.exec("ROLLBACK");
        throw err;
      }
    }
  });

  return wrap(raw);
}

function createMysqlAdapter() {
  const mysql = require("mysql2/promise");
  const pool = mysql.createPool({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 10,
    multipleStatements: true,
    ssl: process.env.DB_SSL === "true" ? { rejectUnauthorized: false } : undefined
  });

  const wrap = (conn) => ({
    client: "mysql",
    location: `${process.env.DB_HOST}:${process.env.DB_PORT || 3306}/${process.env.DB_NAME}`,
    async all(sql, params = []) {
      const [rows] = await conn.execute(sql, params);
      return rows;
    },
    async get(sql, params = []) {
      const [rows] = await conn.execute(sql, params);
      return rows[0] || null;
    },
    async run(sql, params = []) {
      const [result] = await conn.execute(sql, params);
      return {
        insertId: result.insertId ? Number(result.insertId) : null,
        changes: Number(result.affectedRows || 0)
      };
    },
    async exec(sql) {
      await conn.query(sql);
    },
    async transaction(fn) {
      const connection = await pool.getConnection();
      await connection.beginTransaction();
      try {
        const result = await fn(wrap(connection));
        await connection.commit();
        return result;
      } catch (err) {
        await connection.rollback();
        throw err;
      } finally {
        connection.release();
      }
    }
  });

  return wrap(pool);
}

function createPostgresAdapter() {
  const { Pool } = require("pg");
  const pool = new Pool({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT) || 5432,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    ssl: process.env.DB_SSL === "true" ? { rejectUnauthorized: false } : undefined
  });

  const wrap = (conn) => ({
    client: "postgres",
    location: `${process.env.DB_HOST}:${process.env.DB_PORT || 5432}/${process.env.DB_NAME}`,
    async all(sql, params = []) {
      const res = await conn.query(convertPlaceholdersToPg(sql), params);
      return res.rows;
    },
    async get(sql, params = []) {
      const res = await conn.query(convertPlaceholdersToPg(sql), params);
      return res.rows[0] || null;
    },
    async run(sql, params = []) {
      let pgSql = convertPlaceholdersToPg(sql);
      const isInsertWithId =
        /^\s*INSERT\s+INTO\s+/i.test(pgSql) &&
        !/\bINTO\s+site_settings\b/i.test(pgSql) &&
        !/\bRETURNING\b/i.test(pgSql);
      if (isInsertWithId) {
        pgSql = `${pgSql.replace(/;\s*$/, "")} RETURNING id`;
      }
      const res = await conn.query(pgSql, params);
      return {
        insertId: res.rows?.[0]?.id !== undefined ? Number(res.rows[0].id) : null,
        changes: Number(res.rowCount || 0)
      };
    },
    async exec(sql) {
      await conn.query(sql);
    },
    async transaction(fn) {
      const client = await pool.connect();
      await client.query("BEGIN");
      try {
        const result = await fn(wrap(client));
        await client.query("COMMIT");
        return result;
      } catch (err) {
        await client.query("ROLLBACK");
        throw err;
      } finally {
        client.release();
      }
    }
  });

  return wrap(pool);
}

function getAdapter() {
  if (!adapter) {
    if (dbClient === "mysql") {
      adapter = createMysqlAdapter();
    } else if (dbClient === "postgres") {
      adapter = createPostgresAdapter();
    } else {
      adapter = createSqliteAdapter();
    }
  }
  return adapter;
}

async function initializeSchema() {
  if (initialized) return;
  const conn = getAdapter();

  if (conn.client === "mysql") {
    await conn.exec(`
      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) NOT NULL UNIQUE,
        phone VARCHAR(50) DEFAULT '',
        password VARCHAR(255) NOT NULL,
        role VARCHAR(50) NOT NULL DEFAULT 'user',
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
      );
      CREATE TABLE IF NOT EXISTS products (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        price DOUBLE NOT NULL,
        category VARCHAR(120) NOT NULL DEFAULT 'General',
        size VARCHAR(50) NOT NULL DEFAULT 'medium',
        description TEXT,
        image LONGTEXT,
        is_new_arrival TINYINT(1) NOT NULL DEFAULT 0,
        sold_count INT NOT NULL DEFAULT 0,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
      );
      CREATE TABLE IF NOT EXISTS cart_items (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        product_id INT NOT NULL,
        qty INT NOT NULL DEFAULT 1,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        UNIQUE KEY uniq_user_product (user_id, product_id),
        CONSTRAINT fk_cart_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        CONSTRAINT fk_cart_product FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
      );
      CREATE TABLE IF NOT EXISTS orders (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NULL,
        total DOUBLE NOT NULL,
        payment_method VARCHAR(100) NOT NULL DEFAULT 'UPI',
        payment_id VARCHAR(255) DEFAULT '',
        razorpay_order_id VARCHAR(255) DEFAULT '',
        status VARCHAR(50) NOT NULL DEFAULT 'Placed',
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT fk_orders_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
      );
      CREATE TABLE IF NOT EXISTS order_items (
        id INT AUTO_INCREMENT PRIMARY KEY,
        order_id INT NOT NULL,
        product_id INT NULL,
        name VARCHAR(255) NOT NULL,
        price DOUBLE NOT NULL,
        qty INT NOT NULL DEFAULT 1,
        CONSTRAINT fk_order_items_order FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
        CONSTRAINT fk_order_items_product FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE SET NULL
      );
      CREATE TABLE IF NOT EXISTS reviews (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NULL,
        name VARCHAR(255) NOT NULL,
        rating INT NOT NULL DEFAULT 5,
        comment TEXT NOT NULL,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT fk_reviews_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
      );
      CREATE TABLE IF NOT EXISTS subscribers (
        id INT AUTO_INCREMENT PRIMARY KEY,
        email VARCHAR(255) NOT NULL UNIQUE,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
      );
      CREATE TABLE IF NOT EXISTS site_settings (
        \`key\` VARCHAR(100) PRIMARY KEY,
        value LONGTEXT NOT NULL,
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
      );
    `);
  } else if (conn.client === "postgres") {
    await conn.exec(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        name TEXT NOT NULL,
        email TEXT NOT NULL UNIQUE,
        phone TEXT DEFAULT '',
        password TEXT NOT NULL,
        role TEXT NOT NULL DEFAULT 'user',
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
      );
      CREATE TABLE IF NOT EXISTS products (
        id SERIAL PRIMARY KEY,
        name TEXT NOT NULL,
        price DOUBLE PRECISION NOT NULL,
        category TEXT NOT NULL DEFAULT 'General',
        size TEXT NOT NULL DEFAULT 'medium',
        description TEXT NOT NULL DEFAULT '',
        image TEXT NOT NULL DEFAULT '',
        is_new_arrival INTEGER NOT NULL DEFAULT 0,
        sold_count INTEGER NOT NULL DEFAULT 0,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
      );
      CREATE TABLE IF NOT EXISTS cart_items (
        id SERIAL PRIMARY KEY,
        user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
        qty INTEGER NOT NULL DEFAULT 1,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(user_id, product_id)
      );
      CREATE TABLE IF NOT EXISTS orders (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
        total DOUBLE PRECISION NOT NULL,
        payment_method TEXT NOT NULL DEFAULT 'UPI',
        payment_id TEXT DEFAULT '',
        razorpay_order_id TEXT DEFAULT '',
        status TEXT NOT NULL DEFAULT 'Placed',
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
      );
      CREATE TABLE IF NOT EXISTS order_items (
        id SERIAL PRIMARY KEY,
        order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
        product_id INTEGER REFERENCES products(id) ON DELETE SET NULL,
        name TEXT NOT NULL,
        price DOUBLE PRECISION NOT NULL,
        qty INTEGER NOT NULL DEFAULT 1
      );
      CREATE TABLE IF NOT EXISTS reviews (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
        name TEXT NOT NULL,
        rating INTEGER NOT NULL DEFAULT 5,
        comment TEXT NOT NULL,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
      );
      CREATE TABLE IF NOT EXISTS subscribers (
        id SERIAL PRIMARY KEY,
        email TEXT NOT NULL UNIQUE,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
      );
      CREATE TABLE IF NOT EXISTS site_settings (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL,
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
      );
    `);
  } else {
    await conn.exec(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT NOT NULL UNIQUE COLLATE NOCASE,
        phone TEXT DEFAULT '',
        password TEXT NOT NULL,
        role TEXT NOT NULL DEFAULT 'user',
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      );
      CREATE TABLE IF NOT EXISTS products (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        price REAL NOT NULL,
        category TEXT NOT NULL DEFAULT 'General',
        size TEXT NOT NULL DEFAULT 'medium',
        description TEXT NOT NULL DEFAULT '',
        image TEXT NOT NULL DEFAULT '',
        is_new_arrival INTEGER NOT NULL DEFAULT 0,
        sold_count INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      );
      CREATE TABLE IF NOT EXISTS cart_items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        product_id INTEGER NOT NULL,
        qty INTEGER NOT NULL DEFAULT 1,
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        UNIQUE(user_id, product_id),
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
      );
      CREATE TABLE IF NOT EXISTS orders (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER,
        total REAL NOT NULL,
        payment_method TEXT NOT NULL DEFAULT 'UPI',
        payment_id TEXT DEFAULT '',
        razorpay_order_id TEXT DEFAULT '',
        status TEXT NOT NULL DEFAULT 'Placed',
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
      );
      CREATE TABLE IF NOT EXISTS order_items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        order_id INTEGER NOT NULL,
        product_id INTEGER,
        name TEXT NOT NULL,
        price REAL NOT NULL,
        qty INTEGER NOT NULL DEFAULT 1,
        FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
        FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE SET NULL
      );
      CREATE TABLE IF NOT EXISTS reviews (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER,
        name TEXT NOT NULL,
        rating INTEGER NOT NULL DEFAULT 5,
        comment TEXT NOT NULL,
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
      );
      CREATE TABLE IF NOT EXISTS subscribers (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        email TEXT NOT NULL UNIQUE COLLATE NOCASE,
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      );
      CREATE TABLE IF NOT EXISTS site_settings (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL,
        updated_at TEXT NOT NULL DEFAULT (datetime('now'))
      );
    `);

    const orderCols = (await conn.all("PRAGMA table_info(orders)")).map((c) => c.name);
    if (!orderCols.includes("payment_id")) {
      await conn.exec("ALTER TABLE orders ADD COLUMN payment_id TEXT DEFAULT ''");
    }
    if (!orderCols.includes("razorpay_order_id")) {
      await conn.exec("ALTER TABLE orders ADD COLUMN razorpay_order_id TEXT DEFAULT ''");
    }
  }

  initialized = true;
}

const db = {
  get client() {
    return getAdapter().client;
  },
  get location() {
    return getAdapter().location;
  },
  async init() {
    await initializeSchema();
  },
  all(sql, params) {
    return getAdapter().all(sql, params);
  },
  get(sql, params) {
    return getAdapter().get(sql, params);
  },
  run(sql, params) {
    return getAdapter().run(sql, params);
  },
  exec(sql) {
    return getAdapter().exec(sql);
  },
  transaction(fn) {
    return getAdapter().transaction(fn);
  }
};

module.exports = { db };
