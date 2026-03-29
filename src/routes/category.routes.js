const express = require('express');
const router = express.Router();

const categoryController = require('../controllers/category.controller');
const authMiddleware = require('../middlewares/auth.middleware');
const adminMiddleware = require('../middlewares/admin.middleware');

// Listagem de Categorias (Livre para Logados/Público, dependendo da necessidade do front. Aqui deixaremos PÚBLICO como manda o projeto padrão e-commerce)
router.get('/', categoryController.list);


// Inserir Categoria (Restrito: User precisa ser Autenticado E ter Role Admin)
router.post('/', authMiddleware, adminMiddleware, categoryController.create);

module.exports = router;
