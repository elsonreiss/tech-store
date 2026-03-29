const express = require('express');
const cors = require('cors');

const app = express();

// Middlewares essenciais para a API Rest
app.use(cors()); // Permite acesso do Front-end (React/Vue/Angular)
app.use(express.json()); // Habilita o Express a receber e interpretar JSON no body

// Rota raiz para confirmação de status
app.get('/', (req, res) => {
  res.json({
    status: 'online',
    message: 'Bem-vindo à API da Tech Store!',
    version: '1.0'
  });
});

// Importação de Rotas
const authRoutes = require('./routes/auth.routes');
const categoryRoutes = require('./routes/category.routes');
const productRoutes = require('./routes/product.routes');
const cartRoutes = require('./routes/cart.routes');
const orderRoutes = require('./routes/order.routes');
const reviewRoutes = require('./routes/review.routes');

// Injeção dos Rotadores na URL Base
app.use('/auth', authRoutes);
app.use('/categories', categoryRoutes);
app.use('/products', productRoutes);
app.use('/cart', cartRoutes);
app.use('/orders', orderRoutes);
app.use('/reviews', reviewRoutes);

// Mais rotas virão aqui em seguida...

module.exports = app;
