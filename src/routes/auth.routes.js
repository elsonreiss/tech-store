const express = require('express');
const router = express.Router();
const authController = require('../controllers/auth.controller');

// Rota de Registro
router.post('/register', authController.register);

// Rota de Login
router.post('/login', authController.login);

module.exports = router;
