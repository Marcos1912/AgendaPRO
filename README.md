# AgendaPro — Agendamento Inteligente

AgendaPro é uma plataforma SaaS premium projetada para automatizar o agendamento de serviços em barbearias, clínicas e estéticas.

## 🚀 Tecnologias

- **Frontend**: React.js + Vite
- **Estilização**: CSS Vanilla (Design System Customizado)
- **Backend**: Firebase (Auth & Firestore)
- **Automação**: n8n (Integração WhatsApp)

## ✨ Diferenciais

1. **Automação via WhatsApp**: Confirmações e lembretes automáticos via n8n.
2. **Agenda Inteligente**: Visualização clara por profissional e status.
3. **Mini CRM**: Histórico completo de clientes e gastos.
4. **Dashboard Financeiro**: Acompanhamento de faturamento e ticket médio em tempo real.

## 🛠️ Como Iniciar

### Pré-requisitos
- Node.js instalado.

### Instalação
```bash
# Entre na pasta do frontend
cd AgendaPro/frontend

# Instale as dependências
npm install
```

### Desenvolvimento
```bash
# Inicie o servidor dev
npm run dev
```
Acesse `http://localhost:5173/`.

### Configuração do Firebase
Para habilitar a autenticação real e persistência de dados:
1. Crie um projeto no [Firebase Console](https://console.firebase.google.com/).
2. Obtenha suas credenciais do SDK.
3. Atualize o arquivo `src/lib/firebase.js` com suas chaves.
4. No arquivo `.env`, altere `VITE_DEV_BYPASS_AUTH` para `false`.

## 🤖 Automações n8n
Configure os webhooks no seu n8n apontando para a URL definida no seu arquivo `.env`. Os eventos disponíveis são:
- `novo-agendamento`
- `confirmacao`
- `cancelamento`
- `pos-atendimento`
- `reativacao`

---
Desenvolvido com foco em excelência visual e funcional.
