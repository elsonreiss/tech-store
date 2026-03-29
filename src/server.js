require('dotenv').config();
const app = require('./app');

// A porta será 3000 por padrão (.env)
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log('-----------------------------------');
  console.log(`🚀 Servidor rodando na porta ${PORT}`);
  console.log(`🔗 Acesso local: http://localhost:${PORT}`);
  console.log('-----------------------------------');
});
