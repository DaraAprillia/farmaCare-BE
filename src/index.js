const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const { sequelize } = require('./models');

const authRoutes = require('./routes/authRoutes');
const kategoriRoutes = require('./routes/kategoriRoutes');
const obatRoutes = require('./routes/obatRoutes');
const userRoutes = require('./routes/userRoutes');
const transaksiRoutes = require('./routes/transaksiRoutes');
const exportRoutes = require('./routes/exportRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({ origin: 'http://localhost:5173', credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

app.use('/api/auth', authRoutes);
app.use('/api/kategori', kategoriRoutes);
app.use('/api/obat', obatRoutes);
app.use('/api/user', userRoutes);
app.use('/api/transaksi', transaksiRoutes);
app.use('/api/export', exportRoutes);

app.get('/', (req, res) => {
  res.json({ message: 'FarmaCare API berjalan!' });
});

console.log(path.join(__dirname, '../uploads'));

sequelize.authenticate()
  .then(() => {
    console.log('Database terhubung!');
    app.listen(PORT, () => {
      console.log(`Server berjalan di port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Gagal terhubung ke database:', err.message);
  });