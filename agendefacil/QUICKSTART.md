# 🚀 QuickStart - AgendeFácil

## Setup Rápido (5 minutos)

### 1. Instalar Dependências
```bash
cd /workspace/agendefacil
npm install
```

### 2. Configurar Banco de Dados
```bash
npm run db:setup
```

### 3. Popular com Dados de Exemplo (Opcional)
```bash
npm install tsx
npm run db:seed
```

Isso criará:
- ✅ Negócio: "Barbearia Silva"
- ✅ Usuário admin: `admin@barbearia.com` / senha: `123456`
- ✅ 4 serviços (Corte, Barba, etc.)
- ✅ 2 agendamentos de exemplo

### 4. Iniciar Servidor
```bash
npm run dev
```

### 5. Acessar a Aplicação

#### Homepage
http://localhost:3000

#### Login (Admin)
http://localhost:3000/login
- Email: `admin@barbearia.com`
- Senha: `123456`

#### Página de Agendamento (Cliente)
http://localhost:3000/barbearia-silva

---

## 🎯 Fluxo de Uso

### Como Administrador:

1. **Login**: Acesse `/login` com suas credenciais
2. **Dashboard**: Visualize estatísticas e agendamentos
3. **Criar Serviços**: Clique em "Novo Serviço" e adicione seus serviços
4. **Compartilhar Link**: Copie seu link de agendamento e compartilhe com clientes
5. **Gerenciar Agendamentos**: 
   - Confirme agendamentos pendentes
   - Entre em contato via WhatsApp
   - Exclua agendamentos cancelados

### Como Cliente:

1. **Acessar Link**: Receba o link personalizado do negócio
2. **Escolher Serviço**: Selecione o serviço desejado
3. **Escolher Data**: Selecione a data disponível
4. **Escolher Horário**: Escolha o melhor horário
5. **Informar Dados**: Digite nome e WhatsApp
6. **Confirmar**: Agendamento criado! Aguarde confirmação

---

## 🔧 Comandos Úteis

```bash
# Desenvolvimento
npm run dev              # Inicia servidor de desenvolvimento

# Banco de Dados
npm run db:setup         # Configura o banco (gera Prisma client + push schema)
npm run db:seed          # Popula com dados de exemplo

# Build e Produção
npm run build            # Cria build de produção
npm start                # Inicia servidor de produção

# Linting
npm run lint             # Verifica código com ESLint
```

---

## 📱 Integração WhatsApp

### Desenvolvimento (Padrão)
- Mensagens são apenas logadas no console
- Links `wa.me` funcionam normalmente

### Produção (Configurar)
1. Obtenha credenciais de API WhatsApp
2. Configure no `.env`:
```env
WHATSAPP_WEBHOOK_URL=https://sua-api.com/send
WHATSAPP_AUTH_TOKEN=seu-token
```

---

## 🎨 Personalização

### Cores do Tema
Edite no banco de dados (tabela `Business`, campo `colorHex`):
```sql
UPDATE Business SET colorHex = '#10B981' WHERE id = 'seu-id';
```

### Horários Disponíveis
Edite em `app/[slug]/page.tsx`:
```typescript
const generateTimeSlots = () => {
  // Modificar intervalo de horários (atualmente 8h-19h)
  for (let hour = 8; hour < 19; hour++) {
    // ...
  }
};
```

---

## 🐛 Troubleshooting

### Erro: "Token não fornecido"
- Verifique se está logado
- Limpe localStorage e faça login novamente

### Erro: "Negócio não encontrado"
- Verifique o slug na URL
- Certifique-se que o negócio existe no banco

### Erro de Build
```bash
# Limpar e reconstruir
rm -rf .next
npm run build
```

### Resetar Banco de Dados
```bash
# Apagar banco e recriar
rm prisma/dev.db
npm run db:setup
npm run db:seed
```

---

## 📚 Próximos Passos

1. **Adicionar Serviços**: Cadastre seus serviços reais
2. **Personalizar Cores**: Ajuste a identidade visual
3. **Configurar WhatsApp**: Integre com API real
4. **Deploy**: Publique na Vercel ou outra plataforma
5. **Compartilhar**: Divulgue seu link de agendamento

---

## 🆘 Suporte

Para dúvidas ou problemas:
1. Verifique o README.md completo
2. Consulte os logs do console
3. Certifique-se que todas as dependências estão instaladas

---

**Desenvolvido com ❤️ para facilitar agendamentos de pequenos negócios**
