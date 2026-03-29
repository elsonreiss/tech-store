<template>
  <div class="home-container container">
    <header class="hero">
      <h1>Sincronizados com o <span>Futuro</span>.</h1>
      <p>Hardware premium para Setups e Devs de elite.</p>
      
      <!-- Barra Dinâmica de Pesquisa consumindo a Query Params nativa do Prisma Backend -->
      <div class="search-bar">
        <input 
          v-model="searchTerm" 
          @keyup.enter="handleSearch"
          type="text" 
          class="input-glass" 
          placeholder="🔎 Busque por RTX, Monitores, Acessórios..."
        />
        <button @click="handleSearch" class="btn-neon">Investigar</button>
      </div>
    </header>

    <main class="products-grid">
      <div v-if="loading" class="loading-state">
         <!-- Spinner Neón Base -->
         <div class="spinner"></div>
         <p>Carregando inventário de ponta...</p>
      </div>
      
      <div v-else-if="products.length === 0" class="empty-state">
        <p>Nenhuma tecnologia localizada para o radar "<b>{{ searchTerm }}</b>".</p>
      </div>

      <!-- Iteração Limpa dos Componentes Renderizando os JSONs Reais de forma Desacoplada -->
      <ProductCard 
        v-for="product in products" 
        :key="product.id" 
        :product="product"
        :isProcessing="addingId === product.id"
        @add-to-cart="addToCart"
      />
    </main>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import api from '../services/api';
import ProductCard from '../components/ProductCard.vue';
import { useCartStore } from '../stores/cart';
import { useAuthStore } from '../stores/auth';

const router = useRouter();
const products = ref([]);
const searchTerm = ref('');
const loading = ref(true);
const addingId = ref(null); // Feedback visual no Componente Filho (Spinner de compra)

const cartStore = useCartStore();
const authStore = useAuthStore();

const fetchProducts = async (query = '') => {
  loading.value = true;
  try {
    const url = query ? `/products?search=${query}` : '/products';
    const response = await api.get(url);
    products.value = response.data;
  } catch (error) {
    console.error('Falha severa na busca:', error);
  } finally {
    loading.value = false;
  }
};

const handleSearch = () => {
  fetchProducts(searchTerm.value);
};

const addToCart = async (productId) => {
  if (!authStore.isAuthenticated) {
    router.push('/login');
    return;
  }

  addingId.value = productId;
  try {
    await cartStore.addToCart(productId, 1);
  } catch(e) {
    console.error('Falha ao acionar carrinho:', e.message);
  } finally {
    addingId.value = null; // desliga spinner interno do botao
  }
};

onMounted(() => fetchProducts());
</script>

<style scoped>
.hero {
  text-align: center;
  margin-bottom: 4rem;
  margin-top: 2rem;
}

.hero h1 {
  font-size: 3.5rem;
  margin-bottom: 1rem;
}

.hero h1 span {
  color: var(--accent-purple);
  text-shadow: 0 0 20px rgba(138, 43, 226, 0.4);
}

.hero p {
  color: var(--text-muted);
  font-size: 1.2rem;
  margin-bottom: 2rem;
}

.search-bar {
  display: flex;
  gap: 1rem;
  max-width: 600px;
  margin: 0 auto;
}

.products-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 2rem;
  padding-bottom: 4rem;
}

.loading-state, .empty-state {
  grid-column: 1 / -1;
  text-align: center;
  padding: 4rem 0;
  color: var(--text-muted);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;
}

.spinner {
  width: 40px;
  height: 40px;
  border: 4px solid rgba(255,255,255,0.1);
  border-top-color: var(--accent-purple);
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

@media (max-width: 768px) {
  .hero h1 {
    font-size: 2.2rem;
  }
  .hero p {
    font-size: 1rem;
  }
  .search-bar {
    flex-direction: column;
    align-items: stretch;
  }
}
</style>
