const express = require('express');
const router = express.Router();
const { getAll, getById, create, update, destroy } = require('../controllers/kategoriController');
const { verifyToken, verifyAdmin } = require('../middlewares/auth');

router.use(verifyToken);

router.get('/', getAll);
router.get('/:id', getById);
router.post('/', verifyAdmin, create);
router.put('/:id', verifyAdmin, update);
router.delete('/:id', verifyAdmin, destroy);

module.exports = router;