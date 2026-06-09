const express = require('express');
const router = express.Router();
const { getAll, getById, create, getDashboard } = require('../controllers/transaksiController');
const { verifyToken } = require('../middlewares/auth');

router.use(verifyToken);

router.get('/dashboard', getDashboard);
router.get('/', getAll);
router.get('/:id', getById);
router.post('/', create);

module.exports = router;