const express = require('express');
const router = express.Router();

const authMiddleware = require('../middlewares/auth.middleware');
const orderController = require('../controllers/order.controller');

// Operações financeiras restritas a Clientes com Tokens limpos
router.use(authMiddleware);

router.post('/', orderController.checkout);

router.get('/', orderController.listMyOrders);
router.get('/:id', orderController.getMyOrderById);

module.exports = router;
