const express = require('express');
const router = express.Router();
const { verifyToken } = require('../middlewares/authMiddleware');
const subjectController = require('../controllers/subjectController');
const authorize = require('../middlewares/roleMiddleware');

router.get('/', verifyToken, authorize(['admin', 'teacher', 'student']), subjectController.getallsubjects);
router.post('/', verifyToken, authorize(['admin']), subjectController.addsubject);
router.put('/:id', verifyToken, authorize(['admin']), subjectController.updatesubject);
router.delete('/:id', verifyToken, authorize(['admin']), subjectController.deletesubject);

module.exports = router;