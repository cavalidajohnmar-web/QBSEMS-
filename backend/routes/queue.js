// Live queue API. Uses the same engine as the browser (../../queue-core.js); state is saved in MySQL (system_settings.queue_state).
const express = require("express");
const db = require("../config/database");
const { run, fresh } = require("../../queue-core.js");

const router = express.Router();
let S = fresh(), timer;
const ACTIONS = ["issue", "call", "recall", "finish", "transfer", "setStat", "setEn", "voidT", "setLoc", "reset"];

async function init() {
  try {
    await db.query("ALTER TABLE system_settings MODIFY setting_value MEDIUMTEXT NOT NULL");
    const [rows] = await db.query("SELECT setting_value FROM system_settings WHERE setting_key = 'queue_state'");
    if (rows[0]) S = Object.assign(fresh(), JSON.parse(rows[0].setting_value));
    console.log("Queue state loaded (" + S.t.length + " tickets).");
  } catch (e) { console.warn("Queue state not loaded from MySQL:", e.message); }
}
function persist() {
  clearTimeout(timer);
  timer = setTimeout(() => db.query(
    "INSERT INTO system_settings (setting_key, setting_value) VALUES ('queue_state', ?) ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)",
    [JSON.stringify(S)]).catch(e => console.warn("Could not save queue state:", e.message)), 300);
}
router.get("/state", (req, res) => res.json({ state: S }));
router.post("/:action", (req, res) => {
  if (!ACTIONS.includes(req.params.action)) return res.status(404).json({ err: "Unknown action" });
  const out = run(S, req.params.action, (req.body && req.body.args) || []);
  persist();
  res.json(Object.assign({}, out, { state: S }));
});
module.exports = { router, init };
