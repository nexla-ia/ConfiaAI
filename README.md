# TesteAI — Plataforma de teste de fidelidade com IA

## Stack
- **Frontend/Backend**: Next.js 14 (App Router)
- **Banco de dados**: PostgreSQL + Prisma ORM
- **Autenticação**: NextAuth.js (JWT)
- **WhatsApp**: Evolution API ou Z-API
- **IA**: Anthropic Claude (ou OpenAI)
- **Pagamento**: Pagar.me (com suporte a PIX)
- **Orquestração**: n8n (para fluxos de conversa)

---

## Configuração inicial

### 1. Instalar dependências
```bash
npm install
```

### 2. Variáveis de ambiente
```bash
cp .env.example .env.local
```
Edite `.env.local` com suas credenciais.

### 3. Banco de dados
```bash
# Sobe o banco local com Docker
docker run --name testeai-db -e POSTGRES_PASSWORD=senha123 -e POSTGRES_DB=fidelidade_db -p 5432:5432 -d postgres

# Atualiza a DATABASE_URL no .env.local:
# DATABASE_URL="postgresql://postgres:senha123@localhost:5432/fidelidade_db"

# Cria as tabelas
npx prisma db push

# Abre o Prisma Studio (visualizador do banco)
npx prisma studio
```

### 4. Rodar em desenvolvimento
```bash
npm run dev
```
Acesse: http://localhost:3000

---

## Estrutura do projeto

```
src/
├── app/
│   ├── page.tsx                    ← Landing page
│   ├── auth/
│   │   ├── login/page.tsx          ← Login
│   │   └── cadastro/page.tsx       ← Cadastro
│   ├── dashboard/
│   │   ├── page.tsx                ← Dashboard (lista de testes)
│   │   ├── criar-agente/page.tsx   ← Formulário de criação
│   │   └── resultado/page.tsx      ← Acompanhamento + veredito
│   └── api/
│       ├── auth/
│       │   ├── [...nextauth]/      ← NextAuth handler
│       │   └── cadastro/           ← Criar conta
│       ├── agente/
│       │   ├── route.ts            ← CRUD de agentes
│       │   └── [id]/
│       │       ├── route.ts        ← GET agente por ID
│       │       └── disparar/       ← Dispara o agente
│       ├── pagamento/route.ts      ← Criar pagamento + webhook
│       ├── webhook/route.ts        ← Recebe respostas do WhatsApp
│       └── demo/route.ts           ← Mensagem de demonstração
├── lib/
│   ├── prisma.ts                   ← Cliente Prisma singleton
│   ├── auth.ts                     ← Configuração NextAuth
│   ├── whatsapp.ts                 ← Serviço de envio WhatsApp
│   └── agent.ts                    ← Lógica da IA (prompts + respostas)
├── components/
│   └── ui/
│       └── DemoModal.tsx           ← Modal de demonstração
└── styles/
    └── globals.css                 ← Design system + Tailwind
```

---

## Integrações a configurar

### WhatsApp (Evolution API)
1. Suba a Evolution API: https://github.com/EvolutionAPI/evolution-api
2. Crie uma instância e conecte seu número
3. Configure as variáveis `WHATSAPP_*` no `.env.local`
4. Configure o webhook da Evolution API apontando para: `https://seudominio.com/api/webhook`

### n8n
1. Suba o n8n: https://n8n.io
2. Crie um workflow que:
   - Receba mensagens do WhatsApp via Evolution API
   - Identifique a qual agente pertence (pelo número do companheiro)
   - Chame `POST /api/webhook` com `{ agentId, incomingMessage, from }`
3. Configure `N8N_WEBHOOK_URL` com a URL do seu webhook

### Pagar.me
1. Crie uma conta em https://pagar.me
2. Copie as chaves de API
3. No arquivo `src/app/api/pagamento/route.ts`, descomente o bloco da integração Pagar.me
4. Configure o webhook do Pagar.me apontando para: `https://seudominio.com/api/pagamento`

---

## Deploy (Vercel)
```bash
# Instala Vercel CLI
npm i -g vercel

# Deploy
vercel

# Configura variáveis de ambiente no dashboard da Vercel
```

---

## Fluxo completo

1. Usuário acessa landing page → vê demonstração
2. Cria conta com nome, telefone e senha
3. No dashboard, clica em "Novo teste"
4. Configura: nome/gênero do agente + dados do companheiro
5. Paga R$29 (PIX ou cartão via Pagar.me)
6. Responde: "Ele está no celular agora?"
   - **Sim**: acompanha conversa em tempo real no dashboard
   - **Não**: recebe resultado no WhatsApp quando terminar
7. IA envia mensagem, conversa com o companheiro por até 10 trocas
8. Sistema gera veredito: FIEL / INFIEL / INCONCLUSIVO
9. Usuária recebe notificação + vê conversa completa

---

## Observações importantes

- Os dados do companheiro são usados apenas para personalizar a conversa e podem ser apagados após o teste
- Recomendável adicionar política de privacidade e termos de uso
- Cheque a legislação local sobre esse tipo de serviço
