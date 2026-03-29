const prisma = require('../config/prisma');

const add = async (req, res) => {
  try {
    const user_id = req.user.id;
    const { product_id, quantidade } = req.body;

    if (!product_id || !quantidade || quantidade < 1) {
      return res.status(400).json({ error: 'Envie um product_id válido e quantidade mínima de 1.' });
    }

    // Valida se produto existe em catálogo e pega o estoque atual
    const product = await prisma.product.findUnique({
      where: { id: product_id }
    });

    if (!product) {
      return res.status(404).json({ error: 'Produto inexistente.' });
    }

    // Primeiro vamos testar se o Cliente já não tem ele solto no carrinho:
    const itemNoCarrinho = await prisma.cartItem.findFirst({
      where: { user_id, product_id }
    });

    const quantidadeFinal = itemNoCarrinho ? itemNoCarrinho.quantidade + quantidade : quantidade;

    // Regra Rígida de Estoque: Impede adicionar ao carrinho se estourar o limite comercial!
    if (quantidadeFinal > product.estoque) {
      return res.status(400).json({ error: `Estoque insuficiente! Temos apenas ${product.estoque} unidades disponíveis.` });
    }

    let cartItemSaved;

    // Se já existia, a gente atualiza as quantidades em vez de criar duas linhas de Pneus no carrinho
    if (itemNoCarrinho) {
      cartItemSaved = await prisma.cartItem.update({
        where: { id: itemNoCarrinho.id },
        data: { quantidade: quantidadeFinal }
      });
    } else {
      // Cria a nova linha do carrinho amarrada ao usuario
      cartItemSaved = await prisma.cartItem.create({
        data: {
          user_id,
          product_id,
          quantidade
        }
      });
    }

    return res.status(201).json({ message: 'Produto depositado no carrinho', cartItemSaved });

  } catch (error) {
    console.error('Falha de adição ao carrinho:', error);
    return res.status(500).json({ error: 'Erro de transação do Cart.' });
  }
};

const list = async (req, res) => {
  try {
    const user_id = req.user.id; // Tirado do Auth Middleware

    const items = await prisma.cartItem.findMany({
      where: { user_id },
      include: {
        product: {
          select: { nome: true, preco: true, imagem_url: true } // Não precisamos baixar os relacionamentos profundos no Cart, apenas a vitrine basica
        }
      }
    });

    return res.status(200).json(items);
  } catch (error) {
    console.error('Falha listagem de carrinho:', error);
    return res.status(500).json({ error: 'Erro de leitura do Cart.' });
  }
};

const update = async (req, res) => {
  try {
    const { id } = req.params; // ID do Item do carrinho (CartItem.id), não do produto!
    const { quantidade } = req.body;
    const user_id = req.user.id;

    if (!quantidade || quantidade < 1) {
      return res.status(400).json({ error: 'A quantidade deve ser de no mínimo 1. Para remover, use a rota DELETE.' });
    }

    const itemExistente = await prisma.cartItem.findUnique({
      where: { id },
      include: { product: true } // precisamos ler o array do produto pra saber o teto do estoque
    });

    if (!itemExistente || itemExistente.user_id !== user_id) {
      return res.status(404).json({ error: 'Recurso não encontrado no seu carrinho ativo.' });
    }

    if (quantidade > itemExistente.product.estoque) {
      return res.status(400).json({ error: `O fornecedor possui apenas ${itemExistente.product.estoque} unidades!` });
    }

    const updated = await prisma.cartItem.update({
      where: { id },
      data: { quantidade }
    });

    return res.status(200).json({ message: 'Quantidade editada.', updated });

  } catch (error) {
    console.error('Falha Update do Carrinho:', error);
    return res.status(500).json({ error: 'Erro de alteração no Cart.' });
  }
};

const remove = async (req, res) => {
  try {
    const { id } = req.params;
    const user_id = req.user.id;

    const itemExistente = await prisma.cartItem.findUnique({ where: { id } });

    // Regra de Integridade: Impedir que você delete itens do carrinho do coleguinha!
    if (!itemExistente || itemExistente.user_id !== user_id) {
      return res.status(404).json({ error: 'Item não identificado no escopo deste token.' });
    }

    await prisma.cartItem.delete({ where: { id } });

    return res.status(204).send();
  } catch (error) {
    console.error('Falha Delete do Carrinho:', error);
    return res.status(500).json({ error: 'Erro na lixeira do Cart.' });
  }
};

module.exports = {
  add,
  list,
  update,
  remove
};
