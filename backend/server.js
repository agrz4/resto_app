const express = require('express');
require('dotenv').config();
const db = require('./config/db');

const app = express();
const PORT = 3000;

app.use(express.json());

app.get('/', (req, res) => {
    res.status(200).send('Backend API is running');
});

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
})