import { defineStore } from 'pinia';
import api from '../services/api';
import { useAuthStore } from './auth';

export const useCartStore = defineStore('cart', {
  state: () => ({
    items: [],
    loading: false,
    error: null
  }),

  // Recomposição de Totais Virtuais na ponta do Cliente!
  getters: {
    totalItems: (state) => state.items.reduce((acc, current) => acc + current.quantidade, 0),
    totalPrice: (state) => {
      // Retorna a soma total transformando o float primitivo baseado no Array populado do Carrinho
      const sum = state.items.reduce((acc, item) => {
        return acc + (parseFloat(item.product.preco) * item.quantidade);
      }, 0);
      return sum.toFixed(2);
    }
  },

  actions: {
    // Buscar carrinho pela nuvem (GET)
    async fetchCart() {
      const auth = useAuthStore();
      if (!auth.isAuthenticated) return;
      
      this.loading = true;
      try {
        const response = await api.get('/cart');
        this.items = response.data;
      } catch (err) {
        this.error = 'Falha ao sincronizar o carrinho.';
      } finally {
        this.loading = false;
      }
    },

    // Injetar produto na nuvem
    async addToCart(productId, quantity = 1) {
      try {
        await api.post('/cart', {
          product_id: productId,
          quantidade: quantity
        });
        
        // Re-sincroniza silenciosamente chamando a rota novamente:
        await this.fetchCart();
      } catch (err) {
        throw new Error(err.response?.data?.error || 'Estoque esgotado ou problema com o servidor.');
      }
    },

    async removeFromCart(cartId) {
      try {
        await api.delete(`/cart/${cartId}`);
        await this.fetchCart();
      } catch (err) {
        console.error('Delete block:', err);
      }
    },
    
    // Rota cega mágica: Esvaziar carrinho inteiro usando Checkout
    async checkoutOrder() {
      try {
        const response = await api.post('/orders');
        this.items = []; // O Prisma varreu no servidor, varremos o Cache aqui também!
        return response.data;
      } catch (err) {
        throw new Error(err.response?.data?.error || 'Sumiço no carrinho.');
      }
    }
  }
});
