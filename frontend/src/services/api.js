import axios from 'axios';

// Instância base apontando para o seu Servidor NodeJS na porta 3000
const api = axios.create({
  baseURL: 'http://localhost:3000',
  timeout: 10000,
});

// INTERCEPTOR DE REQUESTS: (O Leão-de-Chácara do Frontend)
// Antes de qualquer chamada sair do navegador pro Back-end, essa função sorrateiramente
// checa se o usuário fez login antes e gruda o Token no Cabeçalho HTTP.
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('@TechStore:token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`; // Montagem do Bearer cravando o JWT
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default api;
