const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static("public"));

// 🔑 DB CONNECTION
const db = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "root",
    database: "eventhub"
});

db.connect(err => {
    if (err) {
        console.log("DB ERROR:", err);
    } else {
        console.log("MySQL Connected ✅");
    }
});

// ➕ ADD EVENT
app.post("/addEvent", (req, res) => {
    console.log("Received addEvent request:", req.body);
    const { id, title, date, location, type, capacity, description } = req.body;

    console.log("Extracted data:", { id, title, date, location, type, capacity, description });

    const sql = 'INSERT INTO events (`id`, `title`, `date`, `location`, `type`, `capacity`, `description`) VALUES (?, ?, ?, ?, ?, ?, ?)';

    console.log("SQL:", sql);
    console.log("Values:", [id, title, date, location, type, capacity, description]);

    db.query(sql, [id, title, date, location, type, capacity, description], (err, result) => {
        if (err) {
            console.log("Database error:", err);
            return res.status(500).json({ error: err.message });
        }
        console.log("Insert result:", result);
        res.send("Event added");
    });
});

// 📥 GET EVENTS
app.get("/events", (req, res) => {
    db.query("SELECT * FROM events ORDER BY date ASC", (err, result) => {
        if (err) return res.status(500).send(err);
        res.json(result);
    });
});

// 🚀 RUN SERVER ON 8000
app.listen(8000, () => {
    console.log("Server running on http://localhost:8000");
});

// Test endpoint
app.get("/test", (req, res) => {
    console.log("Test endpoint hit");
    res.send("Server is working");
});