import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'
import './style.css'

const app = createApp(App)

// 1. Injetamos o cérebro
app.use(createPinia())

// 2. Injetamos as pernas (Rotas)
app.use(router)

app.mount('#app')
