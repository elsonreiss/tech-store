const prisma = require('../config/prisma');

// Lista abrangente de Categorias (Aberto aos clientes normais)
const list = async (req, res) => {
  try {
    const categories = await prisma.category.findMany();
    return res.status(200).json(categories);
  } catch (error) {
    console.error('Erro em listar categorias:', error);
    return res.status(500).json({ error: 'Erro interno ao buscar categorias.' });
  }
};

// Criar nova categoria (Restrito a Admins)
const create = async (req, res) => {
  try {
    const { nome } = req.body;

    if (!nome) {
      return res.status(400).json({ error: 'O preenchimento do nome é obrigatório.' });
    }

    // Gerar um Slug programaticamente a partir do nome
    // Exemplo: "Smartphones & Acessórios" -> "smartphones-acessorios"
    const slug = nome
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '') // remove acentos
      .replace(/[^\w\s-]/g, '')        // tira caracteres especiais
      .trim()
      .replace(/\s+/g, '-');           // troca espaços por hífen

    // Checar se a categoria/slug já não existe no catálogo
    const existingCategory = await prisma.category.findUnique({
      where: { slug }
    });

    if (existingCategory) {
      return res.status(409).json({ error: 'Uma categoria idêntica a esta já existe!' });
    }

    const newCategory = await prisma.category.create({
      data: {
        nome,
        slug
      }
    });

    return res.status(201).json({ 
      message: 'Categoria criada!', 
      category: newCategory 
    });

  } catch (error) {
    console.error('Erro em criar categoria:', error);
    return res.status(500).json({ error: 'Falha durante registro da nova categoria.' });
  }
};

module.exports = {
  list,
  create
};
