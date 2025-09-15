const { getUserStocks, addUserStocks } = require('../controllers/UserController');
const authMiddleware = require('../middleware/AuthCheck');


const router = require('express').Router();

 
router.get('/stocks', authMiddleware, getUserStocks)
router.post('/stocks', authMiddleware, addUserStocks)



module.exports = router