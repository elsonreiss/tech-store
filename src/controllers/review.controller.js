const prisma = require('../config/prisma');

const addReview = async (req, res) => {
  try {
    const user_id = req.user.id;
    const { product_id, rating, comentario } = req.body;

    if (!product_id || rating == null || rating < 1 || rating > 5) {
      return res.status(400).json({ error: 'Defina um product_id e conceda uma nota (rating) entre 1 e 5 estrelas obrigatoriamente.' });
    }

    // Valida a existência do produto.
    const product = await prisma.product.findUnique({ where: { id: product_id } });
    if (!product) {
       return res.status(404).json({ error: 'Produto-alvo não localizado.' });
    }

    const reviewSaved = await prisma.review.create({
      data: {
        user_id,
        product_id,
        rating,
        comentario
      }
    });

    return res.status(201).json({ message: 'Feedback enviado com sucesso para o logógrafo!', reviewSaved });

  } catch (error) {
    console.error('Falha de escrita do Review:', error);
    return res.status(500).json({ error: 'Sistema de comentários inativo.' });
  }
};

const getProductReviews = async (req, res) => {
  try {
    const { productId } = req.params;

    const portfolio = await prisma.review.findMany({
      where: { product_id: productId },
      orderBy: { id: 'desc' }, // O ID via UUID não provém data cronológica limpa, mas atende a ordenação básica do banco. O ideal real seria um createdAt.
      include: {
        user: { select: { nome: true } } // Trás a assinatura do autor do Review
      }
    });

    return res.status(200).json(portfolio);
  } catch (error) {
    console.error('Falha na obtenção do catálogo de reações:', error);
    return res.status(500).json({ error: 'Não foi possível ler as Reviews do BD.' });
  }
};

module.exports = {
  addReview,
  getProductReviews
};
