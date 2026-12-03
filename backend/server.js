
const express = require("express");
const cors = require("cors");
require("dotenv").config({ path: __dirname + "/.env" });

const db = require("./config/database");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

const path = require("path");
const queue = require("./routes/queue");
app.use("/api/queue", queue.router);                       // live queue API
const users = require("./routes/users");
app.use("/api/users", users.router);                       // staff accounts + login check
app.use(express.static(path.join(__dirname, "..")));       // serves the whole frontend (phones open it over Wi-Fi)

// Home route
app.get("/", (req, res) => {
    res.redirect("/Login%20Page/Login.html");
});

// Test MySQL connection
app.get("/api/health", async (req, res) => {
    try {
        const [rows] = await db.query(
            "SELECT DATABASE() AS databaseName"
        );

        res.json({
            success: true,
            message: "MySQL connected successfully!",
            database: rows[0].databaseName
        });

    } catch (error) {
        console.error(error.message);

        res.status(500).json({
            success: false,
            message: "MySQL connection failed."
        });
    }
});

// Start server
const PORT = process.env.PORT || 3000;

queue.init();
users.init();
app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
});
