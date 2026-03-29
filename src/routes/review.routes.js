const express = require('express');
const router = express.Router();

const authMiddleware = require('../middlewares/auth.middleware');
const reviewController = require('../controllers/review.controller');

// Listagem de reviews de um produto da loja (Aberto e público ao mundo na vitrine)
router.get('/product/:productId', reviewController.getProductReviews);

// Cadastro de Feedback de Review (Restrito explicitamente a Logados, nota de 1 a 5)
router.post('/', authMiddleware, reviewController.addReview);

module.exports = router;
