const prisma = require('../config/prisma');

const checkout = async (req, res) => {
  try {
    const user_id = req.user.id;

    // 1. Coleta o carrinho do usuário na vida real
    const cartItems = await prisma.cartItem.findMany({
      where: { user_id },
      include: { product: true }
    });

    if (cartItems.length === 0) {
      return res.status(400).json({ error: 'Não é possível processar um Pedido com o carrinho vazio!' });
    }

    // 2. Transação Complexa Inicial:
    // Temos que processar todos os preços localmente no NodeJS usando o Preço Real do Banco `product.preco`.
    // Isso evita o Hack de "Inspecionar Elemento" no HTML do browser onde o aluno mudaria o preço para zero!
    
    let subTotal = 0;
    
    // Verificações finais de estoque caso produtos tenham esgotado enquanto o cliente lanchava e não fechava logo a compra.
    for (const item of cartItems) {
      if (item.quantidade > item.product.estoque) {
        return res.status(409).json({ 
          error: `Alguém comprou o item ${item.product.nome} antes de você! Atualize o seu carrinho (estoque disponível recuou pra ${item.product.estoque}).`
        });
      }
      
      subTotal += (parseFloat(item.product.preco) * item.quantidade);
    }

    // A mágica anti-falhas: Injetaremos múltiplos comandos paralelos no Postgres em `$transaction`.
    // Se o banco pegar fogo no meio da dedução do estoque, ele ANULA a compra ao invés de cobrar e não subtrair a calça do armazém (ACID)
    
    const finalOrder = await prisma.$transaction(async (tx) => {
      
      // A - Cria a Cabeça da NFE (O "Order" vazio apontando para PENDING gerando o total contábil)
      const novaOrdem = await tx.order.create({
        data: {
          user_id,
          status: 'PENDING',
          total: subTotal
        }
      });

      // B - Faz o "Bonde do Insert": Mapeia tudo que era CartItem e transforma no documento legal de OrderItem atrelando na ID Pái da `novaOrdem.id` cravando a foto contábil do `preco_unitario` do dia.
      const ordensDeItensParaCriar = cartItems.map((item) => ({
        order_id: novaOrdem.id,
        product_id: item.product_id,
        quantidade: item.quantidade,
        preco_unitario: item.product.preco // Crava o preço atual
      }));
      
      await tx.orderItem.createMany({
        data: ordensDeItensParaCriar
      });

      // C - Dar as devidas "baixas de Estoque"!
      // Vamos rodar um loop Update pro saldo físico subtraindo o que entrou da Request
      for (const item of cartItems) {
        await tx.product.update({
          where: { id: item.product_id },
          data: {
            estoque: {
              decrement: item.quantidade
            }
          }
        });
      }

      // D - Passar a vassoura no "Local Storage": Apagar o carrinho inteiro daquele cliente
      await tx.cartItem.deleteMany({
        where: { user_id }
      });

      return novaOrdem;
    });

    return res.status(201).json({ message: 'Pedido Registrado com Sucesso!', finalOrder });

  } catch (error) {
    console.error('Falha gravissima no fechamento de pacote transacional via ACID Prisma:', error);
    return res.status(500).json({ error: 'Motor de finalização abortou as tratativas por falha estrutural.' });
  }
};


const listMyOrders = async (req, res) => {
  try {
    const user_id = req.user.id;
    const historico = await prisma.order.findMany({
      where: { user_id },
      orderBy: { created_at: 'desc' },
      include: {
        items: {
          include: {
            product: { select: { nome: true } } // Retorna os nomes pra interface ser legível
          }
        }
      }
    });

    return res.status(200).json(historico);
  } catch (error) {
    console.error('Falha recuperando o passado do cliente:', error);
    return res.status(500).json({ error: 'Motor de faturamento não acessível.' });
  }
};

const getMyOrderById = async (req, res) => {
  try {
    const { id } = req.params;
    const user_id = req.user.id;
    
    const pedidoFoco = await prisma.order.findUnique({
      where: { id },
      include: {
        items: {
          include: { product: true }
        }
      }
    });

    if (!pedidoFoco || pedidoFoco.user_id !== user_id) {
       return res.status(404).json({ error: 'Nenhuma Ocorrência NFe.' });
    }

    return res.status(200).json(pedidoFoco);

  } catch(error) {
    console.error('Falha recuperando unidade individual do cliente:', error);
    return res.status(500).json({ error: 'Recurso irresponsivo.' });
  }
};

module.exports = {
  checkout,
  listMyOrders,
  getMyOrderById
};
