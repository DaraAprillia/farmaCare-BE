const express = require('express');
const router = express.Router();
const { getAll, getById, create, update, destroy, getProfile } = require('../controllers/userController');
const { verifyToken, verifyAdmin } = require('../middlewares/auth');
const upload = require('../middlewares/upload');

router.use(verifyToken);

router.get('/profile', getProfile);
router.get('/', verifyAdmin, getAll);
router.get('/:id', verifyAdmin, getById);
router.post('/', verifyAdmin, upload.single('foto'), create);
router.put('/:id', upload.single('foto'), update);
router.delete('/:id', verifyAdmin, destroy);

module.exports = router;