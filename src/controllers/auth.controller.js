const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const prisma = require('../config/prisma');

const register = async (req, res) => {
  try {
    const { nome, email, senha } = req.body;

    if (!nome || !email || !senha) {
      return res.status(400).json({ error: 'Nome, email e senha são obrigatórios.' });
    }

    // Validação se o e-mail já existe
    const userExists = await prisma.user.findUnique({
      where: { email }
    });

    if (userExists) {
      return res.status(409).json({ error: 'Este e-mail já está em uso.' });
    }

    // Criptografa a senha gerando um Salt de 10 rounds
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(senha, saltRounds);

    // Cria o novo usuário (como definido no prisma, a Role default é CUSTOMER)
    const newUser = await prisma.user.create({
      data: {
        nome,
        email,
        senha: hashedPassword
      }
    });

    // Filtra o retorno para não exibir a senha no payload
    return res.status(201).json({
      message: 'Usuário cadastrado com sucesso!',
      user: {
        id: newUser.id,
        nome: newUser.nome,
        email: newUser.email,
        role: newUser.role,
        created_at: newUser.created_at
      }
    });

  } catch (error) {
    console.error('Erro no registro:', error);
    return res.status(500).json({ error: 'Erro interno no servidor ao tentar registrar usuário.' });
  }
};

const login = async (req, res) => {
  try {
    const { email, senha } = req.body;

    if (!email || !senha) {
      return res.status(400).json({ error: 'Email e senha são obrigatórios.' });
    }

    // Busca usuário pelo e-mail
    const user = await prisma.user.findUnique({
      where: { email }
    });

    if (!user) {
      return res.status(401).json({ error: 'Credenciais inválidas.' });
    }

    // Compara a senha informada com o Hash do banco de dados
    const isMatched = await bcrypt.compare(senha, user.senha);

    if (!isMatched) {
      return res.status(401).json({ error: 'Credenciais inválidas.' });
    }

    const jwtSecret = process.env.JWT_SECRET;
    if (!jwtSecret) {
      throw new Error("Variável JWT_SECRET ausente no arquivo .env");
    }

    // Gera o Token contendo informações não sensíveis que precisamos rápido
    // Expiração sugerida: 24 horas ('1d')
    const token = jwt.sign(
      { 
        id: user.id, 
        role: user.role 
      },
      jwtSecret,
      { expiresIn: '1d' }
    );

    return res.status(200).json({
      message: 'Login realizado com sucesso',
      token,
      user: {
        id: user.id,
        nome: user.nome,
        email: user.email,
        role: user.role
      }
    });

  } catch (error) {
    console.error('Erro no login:', error);
    return res.status(500).json({ error: 'Erro interno no servidor de autenticação.' });
  }
};

module.exports = {
  register,
  login
};
