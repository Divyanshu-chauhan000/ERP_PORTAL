const express = require('express');
const router = express.Router();
const noticeController = require('../controllers/noticeController');
const { verifyToken } = require('../middlewares/authMiddleware');
const authorize = require('../middlewares/roleMiddleware');

router.get('/', verifyToken, noticeController.getNotices);
router.post('/', verifyToken, authorize(['admin', 'teacher']), noticeController.addNotice);
router.delete('/:id', verifyToken, authorize(['admin']), noticeController.deleteNotice);

module.exports = router;
