const express = require('express');
const router = express.Router();
const feesController = require('../controllers/feesController');
const {verifyToken} = require('../middlewares/authMiddleware');
const authorize = require('../middlewares/roleMiddleware');

router.get('/' ,verifyToken, feesController.getFees);
router.post('/' ,verifyToken, authorize(['admin']), feesController.addfees);
router.put('/:id' ,verifyToken, authorize(['admin']), feesController.updatefees);
router.delete('/:id' ,verifyToken, authorize(['admin']), feesController.deletefees);

router.get('/totalcollected' , verifyToken, authorize(['admin']), feesController.totalFeesCollected);
router.get('/feesbalance' , verifyToken , feesController.balance_due)

module.exports = router;