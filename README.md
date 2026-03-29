<h1 align="center">Tech Store API (E-Commerce Completo) 🛒🤖</h1>

<p align="center">
  Sistema de back-end robusto e contábil projetado para gestão de inventário, fechamento dinâmico de carrinho de compras (com verificação real-time de estoque) e avaliações. Construído sobre Padrões de Clean Code sob as chancelas de transações seguras (ACID) do ORM Prisma!
</p>

## ✨ Tecnologias Utilizadas
- **Node.js + Express** (Core Funcional e Malha MVC do Servidor HTTP)
- **PostgreSQL** hospedado na Nuvem (Gerenciamento de DB via __Supabase__)
- **Prisma 7.x** (ORM + Adapter Pg via PgBouncer + Controle Transacional)
- **JsonWebToken & Bcrypt** (Hash Crypt 10 rounds e Distribuição de crachás Autenticadores)

## 📌 Funcionalidades Core
✅ **Módulo de Autenticação Dual**: Cadastro de Usuários isolados e permissões avançadas `[Roles: ADMIN / CUSTOMER]`. <br>
✅ **Catálogo Blindado**: Administradores detém os verbos `POST/PUT/DELETE` com Hard-Deletes em toda árvore de _Categorias_ e _Produtos_.<br>
✅ **Transação Pura de Carrinho de Compras ($transaction)**: Preços não podem ser manipulados. O End-Point final lê seu Token, busca o valor do produto na prateleira física, verifica o Estoque exato simultâneo, cria a Nota Fiscal de Encomenda (`Order`) e subtrai nativamente os Items do galpão digital!

## 🚀 Como Rodar o Servidor
Certifique-se de possuir o **Node.Js (>= v18)** e uma conta no Supabase.

1️⃣ Clone o Repositório e pule pra dentro:
```bash
git clone https://github.com/SEU_USER/tech-store.git
cd tech-store
```

2️⃣ Instale as Bibliotecas
```bash
npm install
```

3️⃣ Configure seu Ambiente local
Copie a casca predefinida pelo projeto para criar o arquivo vital da Máquina:
```bash
cp .env.example .env
```
Preencha o `.env` gerado injetando a URL oficial Pooling de DB do seu Supabase (`DATABASE_URL`), a sua via Direta (`DIRECT_URL`) e crie uma String Extensa com um gerador via internet para sua `JWT_SECRET`.

4️⃣ Rode o Subistema Contábil de Dados e Sincronize (Migrations):
```bash
npx prisma generate
npx prisma migrate dev --name init_db
```

5️⃣ Dê o Play no Ambiente DEV 🎮:
```bash
npm run dev
```

Seu painel estará rodando em `http://localhost:3000`. Crie seu primeiro POST no `/auth/register` usando os tutoriais da pasta src.

<p align="center">
 Desenvolvido como trabalho acadêmico para o curso de graduação em Análise e Desenvolvimento de Sistemas (ADS) da UNAMA.
</p>
