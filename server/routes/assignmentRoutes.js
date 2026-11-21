const express = require('express');
const router = express.Router();
const assignmentController = require('../controllers/assignmentController');
const { verifyToken } = require('../middlewares/authMiddleware');
const authorize = require('../middlewares/roleMiddleware');

router.get('/', verifyToken, assignmentController.getAssignments);
router.post('/', verifyToken, authorize(['admin', 'teacher']), assignmentController.addAssignment);
router.delete('/:id', verifyToken, authorize(['admin', 'teacher']), assignmentController.deleteAssignment);

module.exports = router;
