<template>
  <div class="product-card glass-panel">
    <!-- Imagem Vazia (Fallback Cyberpunk de Testes) -->
    <div class="image-wrapper">
      <img v-if="product.imagem_url" :src="product.imagem_url" :alt="product.nome" @error="imageError = true" v-show="!imageError"/>
      <div v-if="imageError || !product.imagem_url" class="img-placeholder">🔌 {{ product.category?.nome || 'Tecnologia' }}</div>
    </div>
    
    <div class="card-body">
      <div class="badges" v-if="product.destaque">
        <span class="badge-destaque">🌟 Escolha Premium</span>
      </div>
      
      <h3 class="title">{{ product.nome }}</h3>
      <p class="desc">{{ product.descricao || 'Item essencial para seu Setup Gamer/Office da TechStore original.' }}</p>
      
      <div class="footer">
        <span class="price">R$ {{ parseFloat(product.preco).toLocaleString('pt-BR', { minimumFractionDigits: 2 }) }}</span>
        
        <!-- Botão Conector Reativo: Envia instrução ao Pinia -> Rota POST Node -> Retorna Nova Quantidade. -->
        <button 
          v-if="product.estoque > 0" 
          @click="$emit('add-to-cart', product.id)" 
          class="btn-neon add-btn"
          :disabled="isProcessing"
        >
          <span v-if="!isProcessing">+ Comprar</span>
          <span v-else>↻</span>
        </button>
        <span v-else class="out-stock">⨯ Esgotado</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';

const props = defineProps({
  product: {
    type: Object,
    required: true
  },
  isProcessing: {
    type: Boolean,
    default: false
  }
});

defineEmits(['add-to-cart']);

const imageError = ref(false);
</script>

<style scoped>
.product-card {
  display: flex;
  flex-direction: column;
  overflow: hidden;
  transition: transform 0.3s ease, border-color 0.3s ease;
}

.product-card:hover {
  transform: translateY(-5px);
  border-color: rgba(138, 43, 226, 0.4);
  box-shadow: 0 10px 30px rgba(0,0,0,0.5);
}

.image-wrapper {
  height: 200px;
  width: 100%;
  background: rgba(0, 0, 0, 0.3);
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
}

.image-wrapper img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.img-placeholder {
  color: var(--accent-purple);
  opacity: 0.7;
  font-weight: 600;
  letter-spacing: 2px;
  text-transform: uppercase;
  font-size: 0.9rem;
}

.card-body {
  padding: 1.5rem;
  display: flex;
  flex-direction: column;
  flex-grow: 1;
}

.badges {
  margin-bottom: 0.75rem;
}

.badge-destaque {
  background: rgba(138, 43, 226, 0.2);
  color: #cca8ff;
  font-size: 0.7rem;
  padding: 3px 8px;
  border-radius: 4px;
  font-weight: bold;
}

.title {
  font-size: 1.25rem;
  margin-bottom: 0.5rem;
  color: white;
}

.desc {
  font-size: 0.85rem;
  color: var(--text-muted);
  line-height: 1.4;
  margin-bottom: 1.5rem;
  flex-grow: 1;
}

.footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: auto;
}

.price {
  font-size: 1.4rem;
  font-weight: 800;
  color: #fff;
  text-shadow: 0 0 10px rgba(255,255,255,0.2);
}

.add-btn {
  padding: 0.5rem 1rem;
}

.out-stock {
  color: #ff4757;
  font-weight: bold;
  font-size: 0.9rem;
}
</style>
