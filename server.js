const express = require('express');
const bodyParser = require('body-parser');
const mysql = require('mysql2');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(bodyParser.json());

// Konfigurasi Database
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'db_ojeksiber'
});

// Connect ke database
db.connect(err => {
    if (err) {
        console.error('Gagal koneksi ke database:', err);
    } else {
        console.log('Berhasil koneksi ke database');
    }
});

// MIDDLEWARE FORENSIK (Mencatat Jejak Digital)
app.use((req, res, next) => {
    const ip = req.headers['x-forwarded-for'] || req.socket.remoteAddress;
    const userAgent = req.headers['user-agent'];
    const timestamp = new Date().toISOString();
    console.log(`[FORENSIC LOG] TIME: ${timestamp} | IP: ${ip} | DEVICE: ${userAgent} | PATH: ${req.path}`);
    next();
});

// LOGIN TIDAK AMAN (Vulnerable to SQL Injection)
app.post('/api/login-vulnerable', (req, res) => {
    const { username, password } = req.body;
    const query = `SELECT * FROM users WHERE username = '${username}' AND password = '${password}'`;
    db.query(query, (err, results) => {
        if (err) return res.status(500).json(err);
        if (results.length > 0) {
            res.json({ message: "LOGIN BERHASIL (Vulnerable)", user: results[0] });
        } else {
            res.status(401).json({ message: "Login Gagal" });
        }
    });
});

// LOGIN AMAN (Secure)
app.post('/api/login-secure', (req, res) => {
    const { username, password } = req.body;
    const query = 'SELECT * FROM users WHERE username = ? AND password = ?';
    db.query(query, [username, password], (err, results) => {
        if (err) return res.status(500).json(err);
        if (results.length > 0) {
            res.json({ message: "LOGIN BERHASIL (Secure)", user: results[0] });
        } else {
            res.status(401).json({ message: "Login Gagal" });
        }
    });
});

// DETEKSI FAKE GPS (Logic Server)
app.post('/api/absen-lokasi', (req, res) => {
    const { isMock } = req.body;
    const ip = req.socket.remoteAddress;
    if (isMock === true) {
        console.log(`[ALERT] FAKE GPS DETECTED from IP: ${ip}`);
        return res.status(403).json({ message: "DILARANG MENGGUNAKAN TUYUL (Fake GPS)!" });
    }
    res.json({ message: "Absen Lokasi Berhasil Diterima" });
});

// Jalankan server
app.listen(3000, () => console.log('Server OjekSiber berjalan di port 3000'));
