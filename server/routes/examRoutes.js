const express = require('express');
const router = express.Router();
const examController = require('../controllers/examController');
const {verifyToken} = require('../middlewares/authMiddleware');
const authorize = require('../middlewares/roleMiddleware');

router.get('/' ,verifyToken, authorize(['admin', 'teacher']), examController.getExams);
router.post('/' ,verifyToken, authorize(['admin', 'teacher']), examController.addExams);
router.put('/:id' ,verifyToken, authorize(['admin', 'teacher']), examController.updateExams);
router.delete('/:id' ,verifyToken, authorize(['admin']), examController.deleteExams);

router.get('/myExams/:id', verifyToken , examController.myExams);
module.exports = router;