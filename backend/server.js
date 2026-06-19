const express = require('express');
const cors = require('cors');
const sqlite3 = require('sqlite3').verbose();
const jwt = require('jsonwebtoken');

const app = express();
app.use(cors());
app.use(express.json());

const SECRET_KEY = 'super-secret-tech-key';

const db = new sqlite3.Database('./shop.sqlite', (err) => {
    if (err) console.error(err.message);
    console.log('Подключено к БД магазина.');
});

db.serialize(() => {
    db.run(`CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT, role TEXT, login TEXT, password TEXT
    )`);
    db.run(`CREATE TABLE IF NOT EXISTS products (
        id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT, description TEXT, price INTEGER, category TEXT
    )`);
    db.run(`CREATE TABLE IF NOT EXISTS orders (
        id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER, items TEXT, total_price INTEGER, status TEXT, date TEXT
    )`);

    db.get("SELECT count(*) as count FROM users", (err, row) => {
        if (row.count === 0) {
            db.run(`INSERT INTO users (name, role, login, password) VALUES 
                ('Иван (Покупатель)', 'user', 'user', '123'),
                ('Администратор', 'admin', 'admin', '123')`);
            
            // Расширенная база комплектующих
            const products = [
                ['NVIDIA GeForce RTX 4090', '24GB GDDR6X, Флагманская видеокарта для 4K гейминга', 6500, 'Видеокарты'],
                ['NVIDIA GeForce RTX 4060 Ti', '8GB GDDR6, Отличный выбор для Full HD', 1400, 'Видеокарты'],
                ['AMD Radeon RX 7900 XTX', '24GB GDDR6, Прямой конкурент от красных', 3800, 'Видеокарты'],
                ['AMD Ryzen 9 7950X', '16 ядер, 32 потока, до 5.7 ГГц. Монстр для работы', 2100, 'Процессоры'],
                ['AMD Ryzen 5 5600X', '6 ядер, 12 потоков, 3.7 - 4.6 ГГц. Топ за свои деньги', 550, 'Процессоры'],
                ['Intel Core i5-13400F', '10 ядер, 16 потоков. Народный процессор', 700, 'Процессоры'],
                ['MSI MAG B650 TOMAHAWK WIFI', 'AM5, 4xDDR5, Wi-Fi 6E, ATX', 850, 'Материнские платы'],
                ['ASUS TUF GAMING B550-PLUS', 'AM4, 4xDDR4, Надежная плата для сборок', 450, 'Материнские платы'],
                ['Samsung 980 PRO 1TB', 'M.2 PCIe 4.0, Чтение 7000 МБ/с', 320, 'Накопители'],
                ['Kingston NV2 500GB', 'M.2 PCIe 4.0, Бюджетный и быстрый', 130, 'Накопители'],
                ['Kingston FURY Beast 32GB', '2x16GB, DDR5, 6000 МГц', 420, 'ОЗУ'],
                ['Corsair Vengeance LPX 16GB', '2x8GB, DDR4, 3200 МГц', 180, 'ОЗУ'],
                ['Chieftec Core 700W', '80 PLUS Gold, Надежный блок питания', 220, 'Блоки питания'],
                ['DeepCool PM850D 850W', '80 PLUS Gold, Для мощных систем', 340, 'Блоки питания'],
                ['Logitech G Pro X Superlight', 'Беспроводная игровая мышь, 63 г', 450, 'Периферия'],
                ['Keychron K8 Pro', 'Механическая клавиатура, Bluetooth, Hot-Swap', 380, 'Периферия']
            ];
            
            products.forEach(p => {
                db.run(`INSERT INTO products (name, description, price, category) VALUES (?, ?, ?, ?)`, p);
            });
        }
    });
});

app.post('/api/login', (req, res) => {
    const { login, password } = req.body;
    db.get(`SELECT id, name, role FROM users WHERE login = ? AND password = ?`, [login, password], (err, user) => {
        if (err || !user) return res.status(401).json({ error: 'Неверные данные' });
        const token = jwt.sign({ id: user.id, role: user.role }, SECRET_KEY);
        res.json({ token, user });
    });
});

app.get('/api/products', (req, res) => {
    db.all(`SELECT * FROM products`, [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

app.post('/api/orders', (req, res) => {
    const { user_id, items, total_price } = req.body;
    const date = new Date().toISOString().split('T')[0];
    db.run(`INSERT INTO orders (user_id, items, total_price, status, date) VALUES (?, ?, ?, ?, ?)`, 
        [user_id, JSON.stringify(items), total_price, 'Ожидает оплаты', date], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ success: true, order_id: this.lastID });
    });
});

app.get('/api/orders', (req, res) => {
    db.all(`SELECT orders.*, users.name as user_name FROM orders JOIN users ON orders.user_id = users.id ORDER BY orders.id DESC`, [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows.map(r => ({ ...r, items: JSON.parse(r.items) })));
    });
});

app.listen(3002, () => console.log(`Бэкенд магазина запущен на порту 3002`));