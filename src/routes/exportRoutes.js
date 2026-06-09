const express = require('express');
const router = express.Router();
const { exportExcel, exportPDF, exportObatExcel } = require('../controllers/exportController');
const { verifyToken } = require('../middlewares/auth');

router.use(verifyToken);

router.get('/transaksi/excel', exportExcel);
router.get('/transaksi/pdf', exportPDF);
router.get('/obat/excel', exportObatExcel);

module.exports = router;