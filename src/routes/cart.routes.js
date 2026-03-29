const express = require('express');
const router = express.Router();

const authMiddleware = require('../middlewares/auth.middleware');
const cartController = require('../controllers/cart.controller');

// Toda a rota de carrinho é obrigatoriamente autenticada
router.use(authMiddleware);

router.get('/', cartController.list);
router.post('/', cartController.add);
router.put('/:id', cartController.update);
router.delete('/:id', cartController.remove);

module.exports = router;
