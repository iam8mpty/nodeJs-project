const express = require("express");
const session = require("express-session");
const bcrypt = require("bcrypt");
const sqlite3 = require("sqlite3").verbose();
const path = require("path");

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(__dirname));

app.use(session({
    secret: "super-secret-key-2025",
    resave: false,
    saveUninitialized: false,
    cookie: { maxAge: 1000 * 60 * 60 * 24 }
}));

const db = new sqlite3.Database(path.join(__dirname, "database.db"));

db.serialize(() => {
    db.run(`CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE NOT NULL,
        email TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        createdAt INTEGER
    )`);

    db.run(`CREATE TABLE IF NOT EXISTS comments (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        userId INTEGER,
        name TEXT,
        email TEXT,
        text TEXT,
        rating INTEGER,
        createdAt INTEGER
    )`);
});

//AUTH
app.post("/api/register", async (req, res) => {
    const { username, email, password } = req.body;
    if (!username || !email || !password || password.length < 6) {
        return res.status(400).json({ error: "Некорректные данные" });
    }

    try {
        const hashed = await bcrypt.hash(password, 10);
        db.run("INSERT INTO users (username, email, password, createdAt) VALUES (?, ?, ?, ?)",
            [username, email, hashed, Date.now()], (err) => {
                if (err) return res.status(400).json({ error: "Пользователь уже существует" });
                res.json({ success: true });
            });
    } catch (e) {
        res.status(500).json({ error: "Ошибка сервера" });
    }
});

app.post("/api/login", (req, res) => {
    const { email, password } = req.body;
    db.get("SELECT * FROM users WHERE email = ?", [email], async (err, user) => {
        if (err || !user) return res.status(401).json({ error: "Неверный email или пароль" });

        const match = await bcrypt.compare(password, user.password);
        if (!match) return res.status(401).json({ error: "Неверный email или пароль" });

        req.session.user = { id: user.id, username: user.username, email: user.email };
        res.json({ success: true, user: req.session.user });
    });
});

app.post("/api/logout", (req, res) => {
    req.session.destroy();
    res.json({ success: true });
});

app.get("/api/me", (req, res) => {
    if (req.session.user) res.json(req.session.user);
    else res.status(401).json({ error: "Не авторизован" });
});

//COMMENTS
app.get("/api/comments", (req, res) => {
    db.all("SELECT * FROM comments ORDER BY createdAt DESC", [], (err, rows) => res.json(rows || []));
});

app.post("/api/comments", (req, res) => {
    const { name, email, text, rating } = req.body;
    const userId = req.session.user?.id;

    if (!name || !email || !text || text.length < 10) {
        return res.status(400).json({ error: "Заполните поля корректно" });
    }

    db.run(`INSERT INTO comments (userId, name, email, text, rating, createdAt) VALUES (?, ?, ?, ?, ?, ?)`,
        [userId, name, email, text, rating || 5, Date.now()], (err) => {
            if (err) return res.status(500).json({ error: "Ошибка сохранения" });
            res.json({ success: true });
        });
});

app.get(["/", "/index.html"], (req, res) => res.sendFile(path.join(__dirname, "index.html")));
app.get("/login", (req, res) => res.sendFile(path.join(__dirname, "login.html")));
app.get("/register", (req, res) => res.sendFile(path.join(__dirname, "register.html")));
app.get("/profile", (req, res) => {
    if (!req.session.user) return res.redirect("/login");
    res.sendFile(path.join(__dirname, "profile.html"));
});

app.listen(PORT, () => console.log(`Сервер запущен: http://localhost:${PORT}`));