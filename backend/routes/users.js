// Staff accounts (Settings > User & Role Management) + login check. Stored in the MySQL `users` table from query.sql.
const express = require("express");
const bcrypt = require("bcryptjs");
const db = require("../config/database");

const router = express.Router();
const ROLES = ["Administrator", "Registrar Staff", "Nurse Staff", "MIS Staff"];
const pub = u => ({ id: u.user_id, username: u.username, full_name: u.full_name, role: u.role, is_active: !!u.is_active });

async function init() {
  try {
    await db.query(`CREATE TABLE IF NOT EXISTS users (
      user_id INT AUTO_INCREMENT PRIMARY KEY,
      username VARCHAR(50) NOT NULL UNIQUE,
      password_hash VARCHAR(255) NOT NULL,
      full_name VARCHAR(100) NOT NULL,
      role ENUM('Administrator','Registrar Staff','Nurse Staff','MIS Staff') NOT NULL,
      is_active BOOLEAN DEFAULT TRUE,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP)`);
  } catch (e) { console.warn("users table not ready:", e.message); }
}

function clean(b, needPassword) {
  const full_name = String(b.full_name || "").trim().slice(0, 100);
  const username = String(b.username || "").trim().toLowerCase();
  const password = String(b.password || "");
  const role = String(b.role || "");
  if (!full_name) return { err: "Enter the staff member's name." };
  if (!/^[a-z0-9._-]{3,50}$/.test(username)) return { err: "Username: 3–50 letters, numbers, dot, dash or underscore." };
  if (!ROLES.includes(role)) return { err: "Choose a role." };
  if ((needPassword || password) && password.length < 6) return { err: "Password must contain at least 6 characters." };
  return { full_name, username, password, role };
}

router.get("/", async (req, res) => {
  try {
    const [rows] = await db.query("SELECT user_id, username, full_name, role, is_active FROM users ORDER BY user_id");
    res.json({ users: rows.map(pub) });
  } catch (e) { res.status(500).json({ err: "Could not load users: " + e.message }); }
});

router.post("/", async (req, res) => {
  const c = clean(req.body || {}, true);
  if (c.err) return res.status(400).json(c);
  try {
    const hash = await bcrypt.hash(c.password, 10);
    const [r] = await db.query("INSERT INTO users (username, password_hash, full_name, role) VALUES (?,?,?,?)", [c.username, hash, c.full_name, c.role]);
    res.json({ user: { id: r.insertId, username: c.username, full_name: c.full_name, role: c.role, is_active: true } });
  } catch (e) {
    if (e.code === "ER_DUP_ENTRY") return res.status(409).json({ err: "That username is already taken." });
    res.status(500).json({ err: "Could not save user: " + e.message });
  }
});

router.patch("/:id", async (req, res) => {
  const id = Number(req.params.id), b = req.body || {};
  try {
    if (typeof b.is_active === "boolean" && Object.keys(b).length === 1) {
      await db.query("UPDATE users SET is_active = ? WHERE user_id = ?", [b.is_active, id]);
      return res.json({ ok: true });
    }
    const c = clean(b, false);
    if (c.err) return res.status(400).json(c);
    if (c.password) await db.query("UPDATE users SET username=?, full_name=?, role=?, password_hash=? WHERE user_id=?", [c.username, c.full_name, c.role, await bcrypt.hash(c.password, 10), id]);
    else await db.query("UPDATE users SET username=?, full_name=?, role=? WHERE user_id=?", [c.username, c.full_name, c.role, id]);
    res.json({ ok: true });
  } catch (e) {
    if (e.code === "ER_DUP_ENTRY") return res.status(409).json({ err: "That username is already taken." });
    res.status(500).json({ err: "Could not update user: " + e.message });
  }
});

// Login check: 200 = ok, 401 = wrong password, 403 = deactivated, 404 = no such account (the page decides what to do)
router.post("/login", async (req, res) => {
  const username = String((req.body || {}).username || "").trim().toLowerCase(), password = String((req.body || {}).password || "");
  try {
    const [rows] = await db.query("SELECT * FROM users WHERE username = ?", [username]);
    if (!rows[0]) return res.status(404).json({ err: "No account with that username." });
    if (!rows[0].is_active) return res.status(403).json({ err: "This account is deactivated. Contact the administrator." });
    if (!(await bcrypt.compare(password, rows[0].password_hash))) return res.status(401).json({ err: "Wrong username or password." });
    res.json({ user: pub(rows[0]) });
  } catch (e) { res.status(500).json({ err: "Login check failed: " + e.message }); }
});

module.exports = { router, init, ROLES };
