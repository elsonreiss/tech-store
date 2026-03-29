<template>
  <nav class="navbar glass-panel">
    <div class="nav-content container">
      <!-- Logo Dinâmica -->
      <router-link to="/" class="brand">
        <span class="neon-text">Tech</span>Store
      </router-link>

      <!-- Menus (Apenas se o Store autenticar) -->
      <div class="nav-links">
        <router-link to="/" class="link">Catálogo</router-link>

        <template v-if="authStore.isAuthenticated">
          <router-link to="/cart" class="link cart-link">
            🛒 Carrinho
            <!-- Distintivo reativo (Badge) informando Qts de itens na prateleira invisível! -->
            <span v-if="cartStore.totalItems > 0" class="badge">
              {{ cartStore.totalItems }}
            </span>
          </router-link>
          
          <button @click="handleLogout" class="btn-neon logout-btn">🚪 Sair</button>
        </template>
        
        <template v-else>
          <router-link to="/login" class="btn-neon">Entrar / Cadastrar</router-link>
        </template>
      </div>
    </div>
  </nav>
</template>

<script setup>
import { onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../stores/auth';
import { useCartStore } from '../stores/cart';

const router = useRouter();
const authStore = useAuthStore();
const cartStore = useCartStore();

const handleLogout = () => {
  authStore.logout();
  cartStore.items = []; // Destrava localmente a visão
  router.push('/login');
};

// Quando The Navigator engata pela primeira vez (F5), tentamos buscar a memoria do Postgre pela Nuvem se ele ja tem Token válido na RAM.
onMounted(() => {
  if (authStore.isAuthenticated) {
     cartStore.fetchCart();
  }
});
</script>

<style scoped>
.navbar {
  position: sticky;
  top: 0;
  z-index: 100;
  border-radius: 0;
  border-bottom: 1px solid rgba(138, 43, 226, 0.2);
}

.nav-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 1rem;
  padding-bottom: 1rem;
}

.brand {
  font-size: 1.5rem;
  font-weight: 800;
  text-decoration: none;
  color: white;
  letter-spacing: 1px;
}

.neon-text {
  color: var(--accent-purple);
  text-shadow: 0 0 10px rgba(138, 43, 226, 0.5);
}

.nav-links {
  display: flex;
  align-items: center;
  gap: 2rem;
}

.link {
  color: var(--text-muted);
  text-decoration: none;
  font-weight: 600;
  transition: color 0.3s ease;
  position: relative;
}

.link:hover {
  color: white;
}

.cart-link {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.badge {
  background: var(--accent-purple);
  color: white;
  font-size: 0.75rem;
  font-weight: bold;
  padding: 0.15rem 0.5rem;
  border-radius: 12px;
  box-shadow: var(--accent-glow);
}

.logout-btn {
  padding: 0.5rem 1rem;
  border-color: rgba(255,50,50,0.5);
}
.logout-btn:hover {
  background: rgba(255,50,50,0.8);
  box-shadow: 0 0 15px rgba(255,50,50,0.5);
}

@media (max-width: 768px) {
  .nav-content {
    flex-direction: column;
    gap: 1rem;
    padding-top: 1.5rem;
    padding-bottom: 1.5rem;
  }
  .nav-links {
    gap: 1rem;
    flex-wrap: wrap;
    justify-content: center;
  }
}
</style>
