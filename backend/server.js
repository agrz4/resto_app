const express = require('express');
const cors = require('cors');
require('dotenv').config();
const db = require('./config/db');

const app = express();
const PORT = 3000;

app.use(cors());

const corsOptions = {
    origin: 'http://localhost:5173', // <-- Ganti dengan port frontend React Anda
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
    credentials: true,
};
app.use(cors(corsOptions));

app.use(express.json());

// 1. Rute Autentikasi
const authRoutes = require('./routes/authRoutes');
app.use('/api/auth', authRoutes);

// 2. Rute Produk
const productRoutes = require('./routes/productRoutes');
app.use('/api/products', productRoutes);

// 3. Rute Order
const orderRoutes = require('./routes/orderRoutes');
app.use('/api/orders', orderRoutes);

app.get('/', (req, res) => {
    res.status(200).send('Backend API is running');
});

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
})