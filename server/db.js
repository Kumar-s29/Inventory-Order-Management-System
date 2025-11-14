const { Pool } = require("pg");
const fs = require("fs");

const connectionString =
  process.env.DATABASE_URL ||
  "postgres://postgres:postgres@localhost:5432/inventory_db";

const pool = new Pool({ connectionString });

async function query(text, params) {
  const res = await pool.query(text, params);
  return res;
}

async function initTables() {
  // Create required tables if they don't exist
  await query(`
    CREATE TABLE IF NOT EXISTS users (
      user_id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      role TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS suppliers (
      supplier_id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      contact TEXT,
      email TEXT
    );

    CREATE TABLE IF NOT EXISTS products (
      product_id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      category TEXT,
      price NUMERIC DEFAULT 0,
      stock INTEGER DEFAULT 0,
      supplier_id TEXT,
      created_at TIMESTAMP DEFAULT now(),
      updated_at TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS customers (
      customer_id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT,
      phone TEXT,
      created_at TIMESTAMP DEFAULT now()
    );

    CREATE TABLE IF NOT EXISTS orders (
      order_id TEXT PRIMARY KEY,
      customer_id TEXT,
      order_date TIMESTAMP DEFAULT now(),
      total_amount NUMERIC DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS order_items (
      order_item_id TEXT PRIMARY KEY,
      order_id TEXT REFERENCES orders(order_id) ON DELETE CASCADE,
      product_id TEXT,
      quantity INTEGER
    );
  `);
}

module.exports = { pool, query, initTables };
