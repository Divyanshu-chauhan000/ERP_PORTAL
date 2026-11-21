const express = require('express');
const router = express.Router();
const studentController = require('../controllers/studentController');
const { verifyToken } = require('../middlewares/authMiddleware');
const authorize = require('../middlewares/roleMiddleware');
const { addStudentValidations } = require('../validators/studentValidator');

router.get('/me', verifyToken, studentController.getMyProfile);
router.get('/with-class', verifyToken, authorize(['admin', 'teacher']), studentController.getStudentwithClass);
router.get('/total-students', verifyToken, authorize(['admin', 'teacher']), studentController.getTotalStudents);
router.get('/count-by-class', verifyToken, authorize(['admin', 'teacher']), studentController.getStudentclasswise);
router.get('/profile/:id', verifyToken, (req, res, next) => {
  if (req.user.role === 'student' && Number(req.user.student_id) !== Number(req.params.id)) {
    return res.status(403).json({ message: "Access denied" });
  }
  if (!['admin', 'teacher', 'student'].includes(req.user.role)) {
    return res.status(403).json({ message: "Access denied" });
  }
  next();
}, studentController.getStudentProfile);

router.get('/', verifyToken, authorize(['admin', 'teacher']), studentController.getAllstudents);
router.post('/', verifyToken, authorize(['admin']), addStudentValidations, studentController.addAllstudents);
router.put('/updatestudent/:id', verifyToken, authorize(['admin', 'teacher']), studentController.updateStudent);
router.put('/:id', verifyToken, authorize(['admin', 'teacher']), studentController.updateStudent);
router.delete('/:id', verifyToken, authorize(['admin']), studentController.deleteStudent);

module.exports = router;
