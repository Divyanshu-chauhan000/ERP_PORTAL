const express = require('express');
const router = express.Router();
const {verifyToken} = require('../middlewares/authMiddleware');
const userController = require('../controllers/userController');
const authorize = require('../middlewares/roleMiddleware');


router.get('/' ,verifyToken, authorize(['admin']), userController.getAllusers);
router.post('/' ,verifyToken, authorize(['admin']), userController.addusers);
router.put('/:id' ,verifyToken, authorize(['admin']), userController.updateusers);
router.delete('/:id' ,verifyToken, authorize(['admin']), userController.deleteusers);

module.exports = router;