const express =  require('express');
const router = express.Router();
const authController = require('./../controllers/authController');
const limiter = require('./../services/limiter');

router.post('/login' , limiter, authController.login);
router.post('/' , limiter, authController.login);

module.exports = router;