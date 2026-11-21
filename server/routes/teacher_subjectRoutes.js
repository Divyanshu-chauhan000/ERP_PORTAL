const express = require('express');
const router = express.Router();
const {verifyToken} = require('../middlewares/authMiddleware');
const teacher_subjectController = require('../controllers/teacher_subjectController');
const authorize = require('../middlewares/roleMiddleware');

router.get('/' ,verifyToken, authorize(['admin', 'teacher']), teacher_subjectController.getTeacher_subject);
router.post('/' ,verifyToken, authorize(['admin']), teacher_subjectController.addTeacher_subject);
router.put('/:id' ,verifyToken, authorize(['admin']), teacher_subjectController.updateTeacher_subject);
router.delete('/:id' ,verifyToken, authorize(['admin']), teacher_subjectController.deleteTeacher_subject);

module.exports = router;