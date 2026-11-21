const express = require('express');
const router = express.Router();
const attendenceController = require('../controllers/attendenceController');
const {verifyToken} = require('../middlewares/authMiddleware');
const authorize = require('../middlewares/roleMiddleware');

router.get('/' ,verifyToken, authorize(['admin', 'teacher']), attendenceController.getattendence);
router.post('/' ,verifyToken, authorize(['admin', 'teacher']), attendenceController.addattendence);
router.put('/:id' ,verifyToken, authorize(['admin', 'teacher']), attendenceController.updateattendence);
router.delete('/:id' ,verifyToken, authorize(['admin']), attendenceController.deleteattendence);

router.get('/overAllAttendence' , verifyToken, authorize(['admin']), attendenceController.getOverallattendence)

router.get('/me' , verifyToken , attendenceController.getMyAttendence);
  
module.exports = router;