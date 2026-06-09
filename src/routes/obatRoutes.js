const express = require('express');
const router = express.Router();
const { getAll, getById, create, update, destroy } = require('../controllers/obatController');
const { verifyToken, verifyAdmin } = require('../middlewares/auth');
const upload = require('../middlewares/upload');

router.use(verifyToken);

router.get('/', getAll);
router.get('/:id', getById);
router.post('/', verifyAdmin, upload.single('foto'), create);
router.put('/:id', verifyAdmin, upload.single('foto'), update);
router.delete('/:id', verifyAdmin, destroy);

module.exports = router;