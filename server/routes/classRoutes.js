const express = require('express');
const router = express.Router();
const classController = require('../controllers/classController');
const { verifyToken } = require('../middlewares/authMiddleware');
const authorize = require('../middlewares/roleMiddleware');

router.get('/', verifyToken, authorize(['admin', 'teacher', 'student']), classController.getclass);
router.post('/', verifyToken, authorize(['admin']), classController.addclass);
router.put('/:class_id', verifyToken, authorize(['admin']), classController.updateclass);
router.put('/:id', verifyToken, authorize(['admin']), classController.updateclass);
router.delete('/:class_id', verifyToken, authorize(['admin']), classController.deleteclass);
router.delete('/:id', verifyToken, authorize(['admin']), classController.deleteclass);

module.exports = router;