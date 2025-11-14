require("dotenv").config();
const express = require("express");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { query, initTables } = require("./db");

const app = express();
app.use(cors());
app.use(express.json());

const JWT_SECRET = process.env.JWT_SECRET || "dev-secret-change-me";

function makeId(prefix = "") {
  return `${prefix}${Date.now().toString(36)}-${Math.random()
    .toString(36)
    .slice(2, 8)}`;
}

async function authMiddleware(req, res, next) {
  try {
    const auth = req.headers.authorization;
    if (!auth || !auth.startsWith("Bearer "))
      return res.status(401).json({ error: "Unauthorized" });
    const token = auth.split(" ")[1];
    const payload = jwt.verify(token, JWT_SECRET);
    req.user = payload;
    next();
  } catch (err) {
    return res.status(401).json({ error: "Invalid token" });
  }
}

// Initialize DB
initTables().catch((err) => {
  console.error("Failed to init tables", err);
  process.exit(1);
});

// Auth
app.post("/api/auth/register", async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    const hashed = bcrypt.hashSync(password, 10);
    const userId = makeId("user-");
    await query(
      "INSERT INTO users(user_id, name, email, password, role) VALUES($1,$2,$3,$4,$5)",
      [userId, name, email, hashed, role || "Employee"]
    );
    res.json({
      message: "User registered",
      user: { user_id: userId, name, email, role: role || "Employee" },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const result = await query("SELECT * FROM users WHERE email = $1", [email]);
    const user = result.rows[0];
    if (!user) return res.status(401).json({ error: "Invalid credentials" });
    const ok = bcrypt.compareSync(password, user.password);
    if (!ok) return res.status(401).json({ error: "Invalid credentials" });
    const token = jwt.sign(
      { user_id: user.user_id, email: user.email, role: user.role },
      JWT_SECRET
    );
    res.json({
      token,
      user: {
        user_id: user.user_id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// Products
app.get("/api/products", authMiddleware, async (req, res) => {
  try {
    const result = await query("SELECT * FROM products");
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/products", authMiddleware, async (req, res) => {
  try {
    const { name, category, price, stock, supplier_id } = req.body;
    const id = makeId("prod-");
    await query(
      "INSERT INTO products(product_id,name,category,price,stock,supplier_id,created_at) VALUES($1,$2,$3,$4,$5,$6,now())",
      [id, name, category, price || 0, stock || 0, supplier_id || null]
    );
    const r = await query("SELECT * FROM products WHERE product_id = $1", [id]);
    res.json(r.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put("/api/products/:id", authMiddleware, async (req, res) => {
  try {
    const id = req.params.id;
    const updates = req.body;
    const fields = [];
    const values = [];
    let i = 1;
    for (const k of Object.keys(updates)) {
      fields.push(`${k} = $${i}`);
      values.push(updates[k]);
      i++;
    }
    values.push(id);
    const sql = `UPDATE products SET ${fields.join(
      ","
    )}, updated_at = now() WHERE product_id = $${i}`;
    await query(sql, values);
    const r = await query("SELECT * FROM products WHERE product_id = $1", [id]);
    res.json(r.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete("/api/products/:id", authMiddleware, async (req, res) => {
  try {
    await query("DELETE FROM products WHERE product_id = $1", [req.params.id]);
    res.json({ message: "Product deleted" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Suppliers
app.get("/api/suppliers", authMiddleware, async (req, res) => {
  try {
    const r = await query("SELECT * FROM suppliers");
    res.json(r.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/suppliers", authMiddleware, async (req, res) => {
  try {
    const id = makeId("sup-");
    const { name, contact, email } = req.body;
    await query(
      "INSERT INTO suppliers(supplier_id,name,contact,email) VALUES($1,$2,$3,$4)",
      [id, name, contact, email]
    );
    const r = await query("SELECT * FROM suppliers WHERE supplier_id = $1", [
      id,
    ]);
    res.json(r.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put("/api/suppliers/:id", authMiddleware, async (req, res) => {
  try {
    const id = req.params.id;
    const updates = req.body;
    const fields = [];
    const values = [];
    let i = 1;
    for (const k of Object.keys(updates)) {
      fields.push(`${k} = $${i}`);
      values.push(updates[k]);
      i++;
    }
    values.push(id);
    const sql = `UPDATE suppliers SET ${fields.join(
      ","
    )} WHERE supplier_id = $${i}`;
    await query(sql, values);
    const r = await query("SELECT * FROM suppliers WHERE supplier_id = $1", [
      id,
    ]);
    res.json(r.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete("/api/suppliers/:id", authMiddleware, async (req, res) => {
  try {
    await query("DELETE FROM suppliers WHERE supplier_id = $1", [
      req.params.id,
    ]);
    res.json({ message: "Supplier deleted" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Customers
app.get("/api/customers", authMiddleware, async (req, res) => {
  try {
    const r = await query("SELECT * FROM customers");
    res.json(r.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/customers", authMiddleware, async (req, res) => {
  try {
    const id = makeId("cust-");
    const { name, email, phone } = req.body;
    await query(
      "INSERT INTO customers(customer_id,name,email,phone,created_at) VALUES($1,$2,$3,$4,now())",
      [id, name, email, phone]
    );
    const r = await query("SELECT * FROM customers WHERE customer_id = $1", [
      id,
    ]);
    res.json(r.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put("/api/customers/:id", authMiddleware, async (req, res) => {
  try {
    const id = req.params.id;
    const updates = req.body;
    const fields = [];
    const values = [];
    let i = 1;
    for (const k of Object.keys(updates)) {
      fields.push(`${k} = $${i}`);
      values.push(updates[k]);
      i++;
    }
    values.push(id);
    const sql = `UPDATE customers SET ${fields.join(
      ","
    )} WHERE customer_id = $${i}`;
    await query(sql, values);
    const r = await query("SELECT * FROM customers WHERE customer_id = $1", [
      id,
    ]);
    res.json(r.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete("/api/customers/:id", authMiddleware, async (req, res) => {
  try {
    await query("DELETE FROM customers WHERE customer_id = $1", [
      req.params.id,
    ]);
    res.json({ message: "Customer deleted" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Orders
app.get("/api/orders", authMiddleware, async (req, res) => {
  try {
    const r = await query("SELECT * FROM orders");
    const orders = r.rows;
    const detailed = await Promise.all(
      orders.map(async (o) => {
        const cust = await query(
          "SELECT * FROM customers WHERE customer_id = $1",
          [o.customer_id]
        );
        const items = await query(
          "SELECT * FROM order_items WHERE order_id = $1",
          [o.order_id]
        );
        const itemsWithProducts = await Promise.all(
          items.rows.map(async (it) => {
            const p = await query(
              "SELECT * FROM products WHERE product_id = $1",
              [it.product_id]
            );
            return {
              ...it,
              product_name: p.rows[0]?.name || "Unknown",
              product_price: p.rows[0]?.price || 0,
            };
          })
        );
        return {
          ...o,
          customer_name: cust.rows[0]?.name || "Unknown",
          items: itemsWithProducts,
        };
      })
    );
    res.json(detailed);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/orders", authMiddleware, async (req, res) => {
  try {
    const { customer_id, items } = req.body;
    // validate stock and compute total
    let total = 0;
    for (const it of items) {
      const r = await query("SELECT * FROM products WHERE product_id = $1", [
        it.product_id,
      ]);
      const product = r.rows[0];
      if (!product)
        return res
          .status(400)
          .json({ error: `Product ${it.product_id} not found` });
      if (product.stock < it.quantity)
        return res
          .status(400)
          .json({ error: `Insufficient stock for ${product.name}` });
      total += Number(product.price) * it.quantity;
    }

    const orderId = makeId("order-");
    await query(
      "INSERT INTO orders(order_id,customer_id,order_date,total_amount) VALUES($1,$2,now(),$3)",
      [orderId, customer_id, total]
    );

    for (let i = 0; i < items.length; i++) {
      const it = items[i];
      const orderItemId = `${orderId}-${i}`;
      await query(
        "INSERT INTO order_items(order_item_id,order_id,product_id,quantity) VALUES($1,$2,$3,$4)",
        [orderItemId, orderId, it.product_id, it.quantity]
      );
      // update product stock
      const p = await query("SELECT * FROM products WHERE product_id = $1", [
        it.product_id,
      ]);
      const newStock = p.rows[0].stock - it.quantity;
      await query("UPDATE products SET stock = $1 WHERE product_id = $2", [
        newStock,
        it.product_id,
      ]);
    }

    res.json({ order_id: orderId, total_amount: total });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get("/api/orders/:id", authMiddleware, async (req, res) => {
  try {
    const id = req.params.id;
    const r = await query("SELECT * FROM orders WHERE order_id = $1", [id]);
    const order = r.rows[0];
    if (!order) return res.status(404).json({ error: "Order not found" });
    const cust = await query("SELECT * FROM customers WHERE customer_id = $1", [
      order.customer_id,
    ]);
    const items = await query("SELECT * FROM order_items WHERE order_id = $1", [
      id,
    ]);
    const itemsWithProducts = await Promise.all(
      items.rows.map(async (it) => {
        const p = await query("SELECT * FROM products WHERE product_id = $1", [
          it.product_id,
        ]);
        return {
          ...it,
          product_name: p.rows[0]?.name || "Unknown",
          product_price: p.rows[0]?.price || 0,
        };
      })
    );
    res.json({
      ...order,
      customer_name: cust.rows[0]?.name || "Unknown",
      items: itemsWithProducts,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Dashboard
app.get("/api/dashboard", authMiddleware, async (req, res) => {
  try {
    const ordersRes = await query("SELECT * FROM orders");
    const productsRes = await query("SELECT * FROM products");
    const orderItemsRes = await query("SELECT * FROM order_items");

    const orders = ordersRes.rows;
    const products = productsRes.rows;
    const orderItems = orderItemsRes.rows;

    const totalRevenue = orders.reduce(
      (s, o) => s + Number(o.total_amount || 0),
      0
    );
    const totalOrders = orders.length;
    const totalProducts = products.length;
    const stockAlerts = products
      .filter((p) => p.stock < 10)
      .map((p) => ({ name: p.name, stock: p.stock, product_id: p.product_id }));

    // top products
    const sales = {};
    for (const it of orderItems) {
      sales[it.product_id] = (sales[it.product_id] || 0) + (it.quantity || 0);
    }
    const topProducts = Object.entries(sales)
      .map(([product_id, qty]) => ({ product_id, total_sold: qty }))
      .sort((a, b) => b.total_sold - a.total_sold)
      .slice(0, 3);

    // monthly revenue
    const monthly = {};
    for (const o of orders) {
      const d = new Date(o.order_date);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(
        2,
        "0"
      )}`;
      monthly[key] = (monthly[key] || 0) + Number(o.total_amount || 0);
    }
    const monthlyData = Object.entries(monthly)
      .map(([month, revenue]) => ({ month, revenue }))
      .sort((a, b) => a.month.localeCompare(b.month));

    res.json({
      totalRevenue,
      totalOrders,
      totalProducts,
      stockAlerts,
      topProducts,
      monthlyRevenue: monthlyData,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Seed
app.post("/api/seed", async (req, res) => {
  try {
    // create admin
    const adminPass = "admin123";
    const adminId = makeId("user-");
    const hashed = bcrypt.hashSync(adminPass, 10);
    await query(
      "INSERT INTO users(user_id,name,email,password,role) VALUES($1,$2,$3,$4,$5) ON CONFLICT DO NOTHING",
      [adminId, "Admin User", "admin@inventory.com", hashed, "Admin"]
    );

    // sample suppliers
    const suppliers = [
      {
        name: "Tech Supplies Co.",
        contact: "555-0101",
        email: "contact@techsupplies.com",
      },
      {
        name: "Office Solutions Ltd.",
        contact: "555-0102",
        email: "sales@officesolutions.com",
      },
    ];
    const supplierIds = [];
    for (const s of suppliers) {
      const id = makeId("sup-");
      supplierIds.push(id);
      await query(
        "INSERT INTO suppliers(supplier_id,name,contact,email) VALUES($1,$2,$3,$4)",
        [id, s.name, s.contact, s.email]
      );
    }

    // products
    const products = [
      {
        name: "Laptop",
        category: "Electronics",
        price: 1299.99,
        stock: 15,
        supplier_id: supplierIds[0],
      },
      {
        name: "Wireless Mouse",
        category: "Accessories",
        price: 29.99,
        stock: 50,
        supplier_id: supplierIds[1],
      },
    ];
    const productIds = [];
    for (const p of products) {
      const id = makeId("prod-");
      productIds.push(id);
      await query(
        "INSERT INTO products(product_id,name,category,price,stock,supplier_id,created_at) VALUES($1,$2,$3,$4,$5,$6,now())",
        [id, p.name, p.category, p.price, p.stock, p.supplier_id]
      );
    }

    // customers
    const customers = [
      { name: "John Smith", email: "john.smith@email.com", phone: "555-1001" },
    ];
    const customerIds = [];
    for (const c of customers) {
      const id = makeId("cust-");
      customerIds.push(id);
      await query(
        "INSERT INTO customers(customer_id,name,email,phone,created_at) VALUES($1,$2,$3,$4,now())",
        [id, c.name, c.email, c.phone]
      );
    }

    // sample order
    const orderId = makeId("order-");
    await query(
      "INSERT INTO orders(order_id,customer_id,order_date,total_amount) VALUES($1,$2,now(),$3)",
      [orderId, customerIds[0], products[0].price + products[1].price * 2]
    );
    await query(
      "INSERT INTO order_items(order_item_id,order_id,product_id,quantity) VALUES($1,$2,$3,$4)",
      [`${orderId}-0`, orderId, productIds[0], 1]
    );
    await query(
      "INSERT INTO order_items(order_item_id,order_id,product_id,quantity) VALUES($1,$2,$3,$4)",
      [`${orderId}-1`, orderId, productIds[1], 2]
    );

    res.json({
      message: "Seeded",
      credentials: { email: "admin@inventory.com", password: adminPass },
      stats: {
        users: 1,
        suppliers: suppliers.length,
        products: products.length,
        customers: customers.length,
        orders: 1,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// Simple health
app.get("/api/health", (req, res) => res.json({ status: "ok" }));

const port = process.env.PORT || 4000;
app.listen(port, () =>
  console.log(`Server listening on http://localhost:${port}`)
);
