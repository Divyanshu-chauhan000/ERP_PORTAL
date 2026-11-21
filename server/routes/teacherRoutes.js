const express = require('express');
const router = express.Router();
const teacherController = require('../controllers/teacherController');
const { verifyToken } = require('../middlewares/authMiddleware');
const authorize = require('../middlewares/roleMiddleware');

router.get('/allteachers', verifyToken, authorize(['admin', 'teacher', 'student']), teacherController.getAllteachers);
router.get('/total-teachers', verifyToken, authorize(['admin', 'teacher']), teacherController.getTotalTeachers);
router.get('/me', verifyToken, teacherController.getMyTeacherProfile);
router.get('/:id', verifyToken, teacherController.getTeacherById);
router.get('/', verifyToken, authorize(['admin', 'teacher', 'student']), teacherController.getAllteachers);
router.post('/', verifyToken, authorize(['admin']), teacherController.addTeacher);
router.put('/updateteacher/:id', verifyToken, authorize(['admin', 'teacher']), teacherController.updateTeacher);
router.put('/:id', verifyToken, authorize(['admin', 'teacher']), teacherController.updateTeacher);
router.delete('/:id', verifyToken, authorize(['admin']), teacherController.deleteteacher);

module.exports = router;