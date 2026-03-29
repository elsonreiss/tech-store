const express = require('express');
const router = express.Router();

const productController = require('../controllers/product.controller');
const authMiddleware = require('../middlewares/auth.middleware');
const adminMiddleware = require('../middlewares/admin.middleware');

// GET Geral do portfólio de Produtos - Livre (com suporte de Search/Category dinamico)
router.get('/', productController.list);

// GET Detalhes do Produto pelo ID - Livre
router.get('/:id', productController.getById);

// ---------- ÁREA RESTRITA AO ADM DO SISTEMA ----------

// Criar o Produto (POST)
router.post('/', authMiddleware, adminMiddleware, productController.create);

// Atualizar o Produto (PUT)
router.put('/:id', authMiddleware, adminMiddleware, productController.update);

// Deletar o Produto (DELETE)
router.delete('/:id', authMiddleware, adminMiddleware, productController.remove);

module.exports = router;
