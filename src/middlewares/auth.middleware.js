const jwt = require('jsonwebtoken');

const authMiddleware = (req, res, next) => {
  // O token vem no formato "Bearer asdjkl2jk3l12k3jl..." no cabeçalho Authorization
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return res.status(401).json({ error: 'Token não fornecido. Acesso negado.' });
  }

  const parts = authHeader.split(' ');

  if (parts.length !== 2 || parts[0] !== 'Bearer') {
    return res.status(401).json({ error: 'Erro de formatação do Token.' });
  }

  const token = parts[1];

  try {
    // Verifica se a assinatura bate com nossa chave JWT_SECRET, e se não expirou
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Injeta as informações do usuário logado dentro da requisição (ex: req.user.id)
    req.user = decoded;
    
    // Passa o controle para o Controller protegido
    return next();
  } catch (error) {
    return res.status(401).json({ error: 'Token inválido ou expirado.' });
  }
};

module.exports = authMiddleware;
