const adminMiddleware = (req, res, next) => {
  // Esse middleware presume que o authMiddleware já rodou antes dele,
  // portanto, req.user já deve existir e conter os dados decodificados do JWT.
  if (!req.user) {
    return res.status(401).json({ error: 'Usuário não autenticado.' });
  }

  // Verifica se o papel exigido no token corresponde a ADMIN
  if (req.user.role !== 'ADMIN') {
    return res.status(403).json({ 
      error: 'Acesso Negado.',
      message: 'Esta rota exige privilégios de Administrador.'
    });
  }

  // Se for ADMIN, permite avançar para a rota
  next();
};

module.exports = adminMiddleware;
