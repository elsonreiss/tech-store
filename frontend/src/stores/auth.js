import { defineStore } from 'pinia';
import api from '../services/api';

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: JSON.parse(localStorage.getItem('@TechStore:user')) || null,
    token: localStorage.getItem('@TechStore:token') || null,
  }),
  
  getters: {
    isAuthenticated: (state) => !!state.token,
    isAdmin: (state) => state.user?.role === 'ADMIN',
  },
  
  actions: {
    async login(email, password) {
      try {
        // Correção de bug E2E: O backend espera Mapeamento PT-BR para a variável "senha" e não "password"
        const response = await api.post('/auth/login', { email, senha: password });
        
        this.token = response.data.token;
        this.user = response.data.user;
        
        localStorage.setItem('@TechStore:token', this.token);
        localStorage.setItem('@TechStore:user', JSON.stringify(this.user));
        
        return true;
      } catch (error) {
        throw new Error(error.response?.data?.error || 'Credenciais Inválidas');
      }
    },
    
    logout() {
      this.user = null;
      this.token = null;
      localStorage.removeItem('@TechStore:token');
      localStorage.removeItem('@TechStore:user');
    }
  }
});
