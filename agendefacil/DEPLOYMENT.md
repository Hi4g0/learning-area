# 🚀 Deployment Guide - AgendeFácil

## Deploy na Vercel (Recomendado)

### Pré-requisitos
- Conta na Vercel (gratuita)
- Repositório Git (GitHub, GitLab, etc.)
- Banco de dados PostgreSQL (recomendado para produção)

### Passo a Passo

#### 1. Preparar Banco de Dados

##### Opção A: Vercel Postgres (Recomendado)
1. Acesse [Vercel Dashboard](https://vercel.com/dashboard)
2. Vá em "Storage" → "Create Database"
3. Escolha "Postgres"
4. Copie a `DATABASE_URL`

##### Opção B: Neon.tech (Gratuito)
1. Acesse [Neon.tech](https://neon.tech)
2. Crie um projeto gratuito
3. Copie a connection string

##### Opção C: Supabase (Gratuito)
1. Acesse [Supabase](https://supabase.com)
2. Crie um projeto
3. Vá em Settings → Database
4. Copie a connection string (modo Pooling)

#### 2. Atualizar Prisma Schema

No arquivo `prisma/schema.prisma`, mude:

```prisma
datasource db {
  provider = "postgresql"  // Era "sqlite"
  url      = env("DATABASE_URL")
}
```

#### 3. Fazer Push do Código

```bash
git init
git add .
git commit -m "Initial commit - AgendeFácil"
git branch -M main
git remote add origin seu-repositorio
git push -u origin main
```

#### 4. Deploy na Vercel

1. Acesse [Vercel Dashboard](https://vercel.com)
2. Clique em "Import Project"
3. Selecione seu repositório
4. Configure as variáveis de ambiente:

```env
DATABASE_URL=postgresql://user:password@host/database
JWT_SECRET=seu-secret-super-seguro-mude-isso
WHATSAPP_WEBHOOK_URL=https://sua-api-whatsapp.com/send
WHATSAPP_AUTH_TOKEN=seu-token-whatsapp
NEXT_PUBLIC_APP_URL=https://seu-app.vercel.app
NEXTAUTH_SECRET=outro-secret-super-seguro
NEXTAUTH_URL=https://seu-app.vercel.app
```

5. Clique em "Deploy"

#### 5. Configurar Banco de Dados (Após Deploy)

```bash
# Instalar Vercel CLI
npm i -g vercel

# Login
vercel login

# Link ao projeto
vercel link

# Executar migrations
vercel env pull .env.local
npx prisma generate
npx prisma db push
```

#### 6. (Opcional) Seed inicial

```bash
# Localmente com env production
npm run db:seed
```

---

## Deploy em Outras Plataformas

### Railway

1. Acesse [Railway.app](https://railway.app)
2. Crie novo projeto
3. Adicione PostgreSQL
4. Conecte seu repositório
5. Configure variáveis de ambiente
6. Deploy automático

### Render

1. Acesse [Render.com](https://render.com)
2. New → Web Service
3. Conecte repositório
4. Configure:
   - Build Command: `npm install && npx prisma generate && npm run build`
   - Start Command: `npm start`
5. Adicione PostgreSQL
6. Configure variáveis de ambiente

### DigitalOcean App Platform

1. Acesse DigitalOcean
2. App Platform → Create App
3. Conecte repositório
4. Adicione Database (PostgreSQL)
5. Configure variáveis de ambiente
6. Deploy

---

## Configuração WhatsApp API

### Opção 1: Evolution API (Open Source)

```bash
# Deploy Evolution API
docker run -d \
  --name evolution-api \
  -p 8080:8080 \
  atendai/evolution-api

# Configure no .env
WHATSAPP_WEBHOOK_URL=http://seu-evolution:8080/message/sendText
WHATSAPP_AUTH_TOKEN=seu-api-key
```

### Opção 2: WhatsApp Business API (Oficial)

1. Cadastre-se no [WhatsApp Business Platform](https://business.whatsapp.com)
2. Configure webhook
3. Obtenha token de acesso
4. Configure variáveis:

```env
WHATSAPP_WEBHOOK_URL=https://graph.facebook.com/v17.0/phone-number-id/messages
WHATSAPP_AUTH_TOKEN=Bearer seu-token-de-acesso
```

### Opção 3: Serviços Terceiros

- **Twilio**: https://www.twilio.com/whatsapp
- **MessageBird**: https://messagebird.com
- **Nexmo**: https://www.vonage.com/communications-apis/messages/

---

## Checklist Pré-Deploy

- [ ] Atualizar `JWT_SECRET` para valor seguro
- [ ] Configurar `NEXT_PUBLIC_APP_URL` com domínio real
- [ ] Trocar SQLite por PostgreSQL/MySQL
- [ ] Configurar WhatsApp API (se necessário)
- [ ] Testar build localmente (`npm run build`)
- [ ] Configurar domínio customizado (opcional)
- [ ] Configurar SSL/HTTPS
- [ ] Testar todas as funcionalidades em produção

---

## Monitoramento

### Logs
```bash
# Vercel
vercel logs

# Railway
railway logs

# Render
# Acesse dashboard → logs
```

### Analytics
- Configure Vercel Analytics
- Google Analytics (opcional)
- PostHog (opcional)

---

## Backup

### Banco de Dados

```bash
# PostgreSQL backup
pg_dump $DATABASE_URL > backup.sql

# Restore
psql $DATABASE_URL < backup.sql
```

### Automated Backups
- Vercel Postgres: Backups automáticos diários
- Neon: Backups automáticos
- Supabase: Backups automáticos

---

## Performance

### Otimizações

1. **Caching**: Configure Redis (opcional)
2. **CDN**: Use Vercel Edge Network
3. **Image Optimization**: Use Next.js Image component
4. **Database**: Adicione índices em campos frequentes

### Prisma Indices

```prisma
model Appointment {
  // ...
  @@index([businessId])
  @@index([startTime])
  @@index([status])
}

model Service {
  // ...
  @@index([businessId])
}
```

---

## Segurança

### Checklist

- [ ] HTTPS habilitado
- [ ] Variáveis de ambiente secretas
- [ ] Rate limiting em APIs críticas
- [ ] Validação de inputs
- [ ] CORS configurado
- [ ] Senhas hasheadas (bcrypt)
- [ ] JWT com expiração

### Headers de Segurança (next.config.js)

```javascript
module.exports = {
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'origin-when-cross-origin' },
        ],
      },
    ];
  },
};
```

---

## Custos Estimados (Planos Gratuitos)

| Serviço | Plano Gratuito | Limite |
|---------|----------------|--------|
| Vercel | Free | 100GB bandwidth/mês |
| Neon (DB) | Free | 512MB storage |
| Supabase | Free | 500MB storage |
| Evolution API | Self-host | Depende do servidor |

**Total mensal para pequenos negócios**: R$ 0 - R$ 100

---

## Domínio Customizado

### Adicionar Domínio na Vercel

1. Compre domínio (Registro.br, Namecheap, etc.)
2. No Vercel: Settings → Domains
3. Adicione seu domínio
4. Configure DNS:
   - CNAME: `www` → `cname.vercel-dns.com`
   - A: `@` → `76.76.21.21`

---

## Troubleshooting em Produção

### Build Falha
```bash
# Verificar logs
vercel logs

# Testar localmente
npm run build
```

### Database Connection Error
- Verificar DATABASE_URL
- Confirmar que Prisma foi gerado
- Testar conexão direta

### WhatsApp não envia
- Verificar WHATSAPP_WEBHOOK_URL
- Confirmar WHATSAPP_AUTH_TOKEN
- Testar endpoint manualmente

---

**Boa sorte com seu deploy! 🚀**
