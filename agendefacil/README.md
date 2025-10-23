# AgendeFácil - Sistema de Agendamentos

Sistema de agendamentos completo para pequenos negócios (barbeiros, clínicas, etc.) com integração total ao WhatsApp.

## 🚀 Funcionalidades

### Para Administradores
- ✅ Cadastro e login com JWT
- ✅ Painel administrativo completo
- ✅ Gerenciamento de serviços (CRUD)
- ✅ Gerenciamento de agendamentos (CRUD)
- ✅ Estatísticas (hoje, semana, mês)
- ✅ Link personalizado de agendamento
- ✅ Integração com WhatsApp (automática e manual)
- ✅ Confirmação de agendamentos com notificação

### Para Clientes
- ✅ Landing page personalizada por negócio
- ✅ Fluxo de agendamento intuitivo (4 passos)
- ✅ Seleção de serviço, data e horário
- ✅ Notificação automática via WhatsApp
- ✅ Link direto para contato com o negócio

## 🛠️ Stack Tecnológico

- **Frontend**: Next.js 15 + React 18 + TypeScript
- **Estilização**: TailwindCSS (design mobile-first)
- **Backend**: Next.js API Routes (Serverless)
- **Banco de Dados**: SQLite + Prisma ORM
- **Autenticação**: JWT (jsonwebtoken)
- **Integrações**: WhatsApp Web API + wa.me

## 📦 Instalação

1. Clone o repositório:
```bash
cd /workspace/agendefacil
```

2. Instale as dependências:
```bash
npm install
```

3. Configure as variáveis de ambiente:
Copie o arquivo `.env.example` para `.env` e ajuste as variáveis:

```env
JWT_SECRET=seu-secret-jwt-super-seguro
WHATSAPP_WEBHOOK_URL=https://sua-api-whatsapp.com/send
WHATSAPP_AUTH_TOKEN=seu-token-whatsapp
NEXT_PUBLIC_APP_URL=http://localhost:3000
DATABASE_URL="file:./dev.db"
```

4. Inicialize o banco de dados:
```bash
npx prisma generate
npx prisma db push
```

5. Execute o servidor de desenvolvimento:
```bash
npm run dev
```

6. Acesse a aplicação:
- Homepage: http://localhost:3000
- Login: http://localhost:3000/login
- Cadastro: http://localhost:3000/signup

## 🎯 Uso

### 1. Criar Conta
1. Acesse `/signup`
2. Preencha os dados do negócio
3. Será redirecionado automaticamente para o painel admin

### 2. Configurar Serviços
1. No painel admin, clique em "Novo Serviço"
2. Preencha nome, duração e preço
3. Salve o serviço

### 3. Compartilhar Link de Agendamento
1. No topo do dashboard, você verá seu link personalizado
2. Copie o link ou compartilhe diretamente no WhatsApp
3. Seus clientes acessarão esse link para agendar

### 4. Gerenciar Agendamentos
1. Visualize todos os agendamentos no dashboard
2. Confirme agendamentos pendentes (envia notificação automática)
3. Entre em contato com clientes via WhatsApp
4. Exclua ou edite agendamentos conforme necessário

## 🔑 Variáveis de Ambiente

| Variável | Descrição | Obrigatório |
|----------|-----------|-------------|
| `JWT_SECRET` | Chave secreta para JWT | ✅ Sim |
| `WHATSAPP_WEBHOOK_URL` | URL do webhook do WhatsApp | Opcional* |
| `WHATSAPP_AUTH_TOKEN` | Token de autenticação do WhatsApp | Opcional* |
| `NEXT_PUBLIC_APP_URL` | URL pública da aplicação | ✅ Sim |
| `DATABASE_URL` | URL do banco de dados | ✅ Sim |

*Se não configuradas, as mensagens automáticas apenas serão logadas no console.

## 📱 Integração WhatsApp

### Mensagens Automáticas (Webhook)
Configure `WHATSAPP_WEBHOOK_URL` e `WHATSAPP_AUTH_TOKEN` para:
- Notificar clientes quando fazem um agendamento
- Confirmar agendamentos automaticamente

### Links wa.me (Manual)
Links clicáveis para conversa direta:
- Clientes podem tirar dúvidas antes de agendar
- Admins podem conversar com clientes após agendamento

## 🎨 Personalização

### Cores do Tema
Cada negócio pode ter sua própria cor de tema:
- Definida no cadastro (campo `colorHex`)
- Aplicada automaticamente na landing page
- Usado em botões e destaques

### Slug Personalizado
- Gerado automaticamente a partir do nome do negócio
- Exemplo: "Barbearia Silva" → `/barbearia-silva`
- Único por negócio

## 📐 Estrutura do Projeto

```
agendefacil/
├── app/
│   ├── api/
│   │   ├── auth/          # Login, signup, me
│   │   ├── appointments/  # CRUD de agendamentos
│   │   ├── services/      # CRUD de serviços
│   │   ├── whatsapp/      # Envio de mensagens
│   │   └── business/      # Busca por slug
│   ├── admin/
│   │   └── dashboard/     # Painel administrativo
│   ├── login/             # Página de login
│   ├── signup/            # Página de cadastro
│   ├── [slug]/            # Landing page pública
│   └── page.tsx           # Homepage
├── lib/
│   ├── auth.ts            # Utilidades de autenticação
│   ├── prisma.ts          # Cliente Prisma
│   └── whatsapp.ts        # Integração WhatsApp
├── prisma/
│   └── schema.prisma      # Schema do banco de dados
└── middleware.ts          # Proteção de rotas admin
```

## 🗄️ Modelo de Dados

### User
- `id`, `email`, `passwordHash`, `name`
- `role`: ADMIN ou CLIENT
- `businessId`: Referência ao negócio

### Business
- `id`, `name`, `whatsappContact`
- `slug`: URL personalizada
- `colorHex`: Cor do tema

### Service
- `id`, `businessId`, `name`
- `durationMin`: Duração em minutos
- `priceBrl`: Preço em reais

### Appointment
- `id`, `businessId`, `serviceId`
- `clientName`, `clientPhone`
- `startTime`: Data/hora do agendamento
- `status`: PENDING, CONFIRMED, CANCELLED

## 🚀 Deploy

### Vercel (Recomendado)
```bash
npm install -g vercel
vercel
```

### Outras plataformas
1. Configure as variáveis de ambiente
2. Execute `npm run build`
3. Execute `npm start`

**Importante**: Certifique-se de usar um banco de dados adequado para produção (PostgreSQL, MySQL, etc.) em vez de SQLite.

## 🔒 Segurança

- ✅ Senhas hasheadas com bcrypt
- ✅ Autenticação JWT
- ✅ Proteção de rotas admin via middleware
- ✅ Validação de dados no backend
- ⚠️ Lembre-se de alterar `JWT_SECRET` em produção!

## 📄 Licença

Este projeto é um MVP (Minimum Viable Product) para demonstração e validação.

## 🤝 Suporte

Para dúvidas ou problemas:
1. Verifique se todas as dependências estão instaladas
2. Confirme que as variáveis de ambiente estão configuradas
3. Certifique-se que o banco de dados foi inicializado

---

Desenvolvido com ❤️ usando Next.js e TailwindCSS
