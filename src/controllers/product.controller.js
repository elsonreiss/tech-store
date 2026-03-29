const prisma = require('../config/prisma');

// Listar catálogo validando parâmetros de sub-filtros no SQL
const list = async (req, res) => {
  try {
    const { category, search } = req.query;

    // Constrói a cláusula "WHERE" do Prisma dinamicamente
    let whereClause = {};

    // 1. O user buscou via query `?category=slug_nome`
    if (category) {
      whereClause.category = {
        slug: category // Busca na entidade "Categoria" o slug correspondente
      };
    }

    // 2. O user buscou "mouse" via `?search=mouse`
    if (search) {
      whereClause.nome = {
        contains: search,
        mode: 'insensitive' // Busca em case-insensitive em Postgres (não distingue Maiúsculas de Minúsc.).
      };
    }

    const products = await prisma.product.findMany({
      where: whereClause,
      include: {
        category: true // Popular o JOIN do nome da categoria atrelado ao produto
      }
    });

    return res.status(200).json(products);
  } catch (error) {
    console.error('Erro em listar produtos:', error);
    return res.status(500).json({ error: 'Ocorreu uma falha no carregamento dos produtos.' });
  }
};

const getById = async (req, res) => {
  try {
    const { id } = req.params;

    const product = await prisma.product.findUnique({
      where: { id },
      include: {
        category: true,
        reviews: true
      }
    });

    if (!product) {
      return res.status(404).json({ error: 'Produto não encontrado pelo sistema.' });
    }

    return res.status(200).json(product);
  } catch (error) {
    console.error('Erro ao buscar produto único:', error);
    return res.status(500).json({ error: 'Erro de processamento da busca unitária.' });
  }
};

const create = async (req, res) => {
  try {
    const { nome, descricao, preco, imagem_url, estoque, destaque, categoria_id } = req.body;

    if (!nome || !descricao || preco == null || !imagem_url || estoque == null || !categoria_id) {
      return res.status(400).json({ error: 'Por favor, envie todas as propriedades exigidas para fundar um Produto.' });
    }

    // Validar coerência: Categoria existe?
    const validCategory = await prisma.category.findUnique({
      where: { id: categoria_id }
    });

    if (!validCategory) {
      return res.status(404).json({ error: 'Categoria fornecida não encontrada no catálogo. Cadastre-a primeiro!' });
    }

    const product = await prisma.product.create({
      data: {
        nome,
        descricao,
        preco,
        imagem_url,
        estoque,
        destaque: destaque || false,
        categoria_id
      }
    });

    return res.status(201).json({ message: 'Lançamento do Produto bem sucedido!', product });

  } catch (error) {
    console.error('Erro ao fabricar Produto:', error);
    return res.status(500).json({ error: 'Conflito de servidor na fase de persistência.' });
  }
};

const update = async (req, res) => {
  try {
    const { id } = req.params;
    
    // Blindagens: Remoção do "id" e "created_at" do Body se os administradores tentarem forjar atualização ilegal
    const payloadEditavel = { ...req.body };
    delete payloadEditavel.id;
    delete payloadEditavel.created_at;

    const produtoExistente = await prisma.product.findUnique({ where: { id } });

    if (!produtoExistente) {
      return res.status(404).json({ error: 'Falha durante atualização. ID de produto inativo ou inexistente.' });
    }

    // Efetua um merge dinâmico apenas das propriedades permitidas pelo Payload
    const updatedProduct = await prisma.product.update({
      where: { id },
      data: payloadEditavel
    });

    return res.status(200).json({ message: 'Características comerciais alteradas!', updatedProduct });

  } catch (error) {
    console.error('Erro durante Atualização do Produto:', error);
    return res.status(500).json({ error: 'Falha letal de infraestrutura ao salvar Updates do pacote de itens.' });
  }
};

const remove = async (req, res) => {
  try {
    const { id } = req.params;

    const produtoSujo = await prisma.product.findUnique({ where: { id } });

    if (!produtoSujo) {
      return res.status(404).json({ error: 'Pedido ignorado. Produto ausente da base relacional.' });
    }

    // Exclusão Física (Hard-Delete) como solicitado no plano para manter fins didáticos do exercício do Bootcamp.
    await prisma.product.delete({
      where: { id }
    });

    // 204 significa a requisição foi um sucesso mas intencionalmente em branco e vazia. Resposta perfeita em exclusões.
    return res.status(204).send();

  } catch (error) {
    console.error('Erro de Exclusão (Delete do Produto):', error);
    return res.status(500).json({ error: 'Erro relacional. Talvez o item possua restrições pesadas de Orders (Pedidos) antigos presos a ele.' });
  }
};

module.exports = {
  list,
  getById,
  create,
  update,
  remove
};
