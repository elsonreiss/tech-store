<template>
  <div class="cart-container container">
    <h1 class="page-title">Módulo de <span style="color:var(--accent-purple)">Checkout</span></h1>
    
    <div v-if="cartStore.loading" class="center-text">Inspecionando os Lotes...</div>
    
    <div v-else-if="cartStore.items.length === 0" class="empty-state glass-panel">
      🛒 Seu compartimento de compras está vazio. <br/>
      <router-link to="/">Volte ao Catálogo</router-link>
    </div>

    <!-- Interface Completa -->
    <div v-else class="cart-layout">
      <!-- Cesta de Produtos -->
      <div class="cart-items">
        <div v-for="item in cartStore.items" :key="item.id" class="cart-item glass-panel">
          <div class="item-visuals">
             <!-- Pequeno Thumbnail caso nao venha com url -->
             <div class="thumb" :style="item.product.imagem_url ? `background-image: url(${item.product.imagem_url})` : ''"></div>
          </div>
          
          <div class="item-info">
             <h3>{{ item.product.nome }}</h3>
             <p class="unit-price">R$ {{ parseFloat(item.product.preco).toFixed(2) }}</p>
          </div>
          
          <div class="item-actions">
             <div class="qty-pill">Quant: <b>{{ item.quantidade }}</b></div>
             <button @click="cartStore.removeFromCart(item.id)" class="btn-neon btn-sm btn-danger">⨯</button>
          </div>
        </div>
      </div>

      <!-- Sumário Fechamento -->
      <div class="cart-summary glass-panel">
        <h3>Painel de Custo</h3>
        <hr class="diver"/>
        
        <div class="summary-line">
           <span>Total Bruto:</span>
           <span class="strong-value">R$ {{ cartStore.totalPrice }}</span>
        </div>
        
        <p class="crypto-note">Sujeito a bloqueio sem garantias de pagamento por via do Token.</p>
        
        <div v-if="feedbackMsg" :class="['feedback-box', feedbackType]">{{ feedbackMsg }}</div>

        <button @click="handleCheckout" class="btn-neon checkout-btn" :disabled="isPaying">
          {{ isPaying ? 'Liquidando ACID...' : 'Autorizar Transação' }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useCartStore } from '../stores/cart';

const cartStore = useCartStore();
const router = useRouter();
const isPaying = ref(false);
const feedbackMsg = ref('');
const feedbackType = ref('');

const handleCheckout = async () => {
   isPaying.value = true;
   feedbackMsg.value = '';
   try {
     await cartStore.checkoutOrder();
     feedbackType.value = 'success';
     feedbackMsg.value = 'SUCESSO! Sua NFe foi registrada e o estoque de produtos foi atualizado.';
     setTimeout(() => router.push('/'), 3000);
   } catch(e) {
     feedbackType.value = 'error';
     feedbackMsg.value = e.message || 'Erro durante a transação.';
   } finally {
     isPaying.value = false;
   }
};

onMounted(() => {
  cartStore.fetchCart();
});
</script>

<style scoped>
.page-title {
  margin: 2rem 0;
  font-size: 2.5rem;
}

.center-text {
  text-align: center;
  color: var(--text-muted);
  padding: 4rem;
}

.empty-state {
  text-align: center;
  padding: 4rem;
  color: var(--text-muted);
}
.empty-state a {
  color: var(--accent-purple);
  text-decoration: none;
  font-weight: bold;
  display: inline-block;
  margin-top: 1rem;
}

.cart-layout {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 2rem;
  align-items: start;
}

.cart-items {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.cart-item {
  display: flex;
  align-items: center;
  padding: 1rem;
  gap: 1.5rem;
}

.thumb {
  width: 80px;
  height: 80px;
  background-color: rgba(255,255,255,0.05);
  background-size: cover;
  background-position: center;
  border-radius: 8px;
}

.item-info {
  flex-grow: 1;
}

.unit-price {
  color: var(--accent-purple);
  font-weight: bold;
  margin-top: 0.5rem;
}

.item-actions {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.qty-pill {
  background: rgba(255,255,255,0.05);
  padding: 0.5rem 1rem;
  border-radius: 20px;
  font-size: 0.85rem;
}

.btn-sm {
  padding: 0.5rem 0.8rem;
  font-size: 1.2rem;
}
.btn-danger {
  border-color: rgba(255,50,50,0.5);
  color: rgba(255,50,50,0.8);
}
.btn-danger:hover {
  background: rgba(255,50,50,0.8);
  color: white;
  box-shadow: 0 0 10px rgba(255,50,50,0.5);
}

.cart-summary {
  padding: 2rem;
  position: sticky;
  top: 100px;
}

.diver {
  border: 0;
  height: 1px;
  background: rgba(255,255,255,0.1);
  margin: 1.5rem 0;
}

.summary-line {
  display: flex;
  justify-content: space-between;
  font-size: 1.25rem;
  margin-bottom: 2rem;
}

.strong-value {
  color: white;
  font-weight: 800;
  text-shadow: 0 0 10px rgba(255,255,255,0.2);
}

.crypto-note {
  font-size: 0.75rem;
  color: var(--text-muted);
  margin-bottom: 1.5rem;
  text-align: center;
}

.feedback-box {
  padding: 1rem;
  margin-bottom: 1rem;
  border-radius: 8px;
  text-align: center;
  font-size: 0.9rem;
  font-weight: bold;
}

.feedback-box.success {
  background: rgba(46, 204, 113, 0.2);
  color: #2ecc71;
  border: 1px solid rgba(46, 204, 113, 0.5);
}

.feedback-box.error {
  background: rgba(255, 71, 87, 0.2);
  color: #ff4757;
  border: 1px solid rgba(255, 71, 87, 0.5);
}

.checkout-btn {
  width: 100%;
  padding: 1.25rem;
  font-size: 1.1rem;
}

@media (max-width: 768px) {
  .cart-layout {
    grid-template-columns: 1fr;
  }
  .cart-item {
    flex-direction: column;
    text-align: center;
    gap: 1rem;
  }
  .item-actions {
    width: 100%;
    justify-content: space-between;
  }
}
</style>
