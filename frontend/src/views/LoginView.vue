<template>
  <div class="login-wrapper container">
    <div class="login-card glass-panel">
      <h2>Entrada <span style="color:var(--accent-purple)">Sistema</span></h2>
      <p class="subtitle">Insira suas credenciais da Tech Store</p>
      
      <form @submit.prevent="submit" class="form-container">
        
        <div v-if="error" class="error-badge">{{ error }}</div>

        <div class="input-group">
          <label>E-mail Governamental/Pessoal</label>
          <input 
            v-model="email" 
            type="email" 
            class="input-glass" 
            placeholder="teste@techstore.com" 
            required 
          />
        </div>

        <div class="input-group">
          <label>Cifra Secreta</label>
          <input 
            v-model="password" 
            type="password" 
            class="input-glass" 
            placeholder="••••••••" 
            required 
          />
        </div>

        <button type="submit" class="btn-neon full-width" :disabled="loading">
          {{ loading ? 'Sincronizando...' : 'Conectar' }}
        </button>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../stores/auth';
import { useCartStore } from '../stores/cart';

const email = ref('');
const password = ref('');
const error = ref('');
const loading = ref(false);

const authStore = useAuthStore();
const cartStore = useCartStore();
const router = useRouter();

const submit = async () => {
  loading.value = true;
  error.value = '';
  
  try {
    await authStore.login(email.value, password.value);
    
    // Sucesso! Busca o carrinho que estava salvo do lado do Node para repopular a UI!
    await cartStore.fetchCart(); 
    
    router.push('/');
  } catch (err) {
    error.value = err.message || 'Falha catastrófica de Login.';
  } finally {
    loading.value = false;
  }
};
</script>

<style scoped>
.login-wrapper {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: calc(100vh - 100px);
}

.login-card {
  width: 100%;
  max-width: 450px;
  padding: 3rem 2rem;
  text-align: center;
}

.login-card h2 {
  font-size: 2rem;
  margin-bottom: 0.5rem;
}

.subtitle {
  color: var(--text-muted);
  margin-bottom: 2rem;
  font-size: 0.9rem;
}

.form-container {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
  text-align: left;
}

.input-group label {
  display: block;
  font-size: 0.85rem;
  margin-bottom: 0.5rem;
  color: var(--text-muted);
  text-transform: uppercase;
  letter-spacing: 1px;
}

.full-width {
  width: 100%;
  margin-top: 1rem;
  padding: 1rem;
}

.error-badge {
  background: rgba(255, 71, 87, 0.2);
  color: #ff4757;
  padding: 1rem;
  border-radius: 8px;
  border: 1px solid rgba(255, 71, 87, 0.5);
  font-size: 0.9rem;
  text-align: center;
  font-weight: bold;
}
</style>
