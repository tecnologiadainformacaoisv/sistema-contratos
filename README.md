# Sistema de Gestão de Contratos — ISV

Sistema web para criação, gestão e controle de contratos administrativos do **Instituto São Vicente (ISV)**, cobrindo o ciclo completo: do cadastro do prestador até o arquivamento do contrato assinado.

---

## Pré-requisitos

- [Node.js](https://nodejs.org/) v18 ou superior
- npm v9 ou superior
- [pm2](https://pm2.keymetrics.io/) instalado globalmente: `npm install -g pm2`
- (Opcional) [ngrok](https://ngrok.com/) para acesso remoto via URL pública

---

## Instalação

```bash
# 1. Instalar dependências do backend
cd backend
npm install

# 2. Instalar dependências do frontend
cd ../frontend
npm install

# 3. Configurar variáveis de ambiente
cp backend/.env.example backend/.env
# Edite backend/.env e preencha ANTHROPIC_API_KEY se tiver uma chave

# 4. Inicializar o banco de dados e popular dados de demonstração
cd backend
npm run seed
```

---

## Rodando o projeto

### Opção 1 — Duplo clique (recomendado no Windows)

Execute `iniciar.bat` na raiz. Ele inicia os 3 processos via pm2 e exibe a URL.

### Opção 2 — pm2 manual

```bash
pm2 start ecosystem.config.js
```

Acesso local: [http://localhost:5173](http://localhost:5173)

### Opção 3 — Desenvolvimento (sem pm2)

```bash
# Terminal 1 — backend
cd backend && npm run dev

# Terminal 2 — frontend
cd frontend && npm run dev
```

### Parar tudo

```bash
pm2 stop ecosystem.config.js
```

---

## Estrutura de pastas

```
/
├── CLAUDE.md                        ← contexto e instruções para Claude Code (IA)
├── README.md                        ← este arquivo
├── ecosystem.config.js              ← configuração pm2 (backend + frontend + ngrok)
├── iniciar.bat                      ← atalho de inicialização no Windows
│
├── prototype/
│   └── sistema_contratos.html       ← protótipo visual de referência (não editar)
│
├── docs/
│   ├── Fluxo do Processo - Final.pdf
│   ├── Fluxo do Processo - Rascunho.pdf
│   ├── Fluxo do Processo - Incrementos.pdf
│   ├── arquivos-teste/              ← arquivos PDF para testar upload no demo
│   └── modelos-contratos/           ← DOCXs originais dos modelos institucionais
│
├── backend/
│   ├── server.js                    ← entry point Express
│   ├── constants.js                 ← enums de status (STATUS_CONTRATO, etc.)
│   ├── prismaClient.js              ← instância singleton do Prisma Client
│   ├── .env                         ← variáveis de ambiente (gitignored)
│   ├── .env.example                 ← template de variáveis de ambiente
│   ├── modelos/                     ← textos dos contratos institucionais (.txt)
│   ├── storage/                     ← arquivos enviados pelos usuários (gitignored)
│   ├── prisma/
│   │   ├── schema.prisma
│   │   ├── migrations/
│   │   └── seed.js                  ← popula dados de demonstração
│   ├── routes/
│   │   ├── prestadores.js           ← Etapa 1: cadastro
│   │   ├── documentos.js            ← Etapa 2: análise documental
│   │   ├── contratos.js             ← Etapas 3–7: geração, aprovação, PDF, assinatura, arquivo
│   │   ├── alertas.js               ← Etapa 8: monitoramento de vigência
│   │   ├── modelos.js               ← lista de modelos de contrato disponíveis
│   │   └── dev.js                   ← utilitários de reset/seed para demo
│   ├── services/
│   │   ├── claude.js                ← integração Anthropic API (geração + análise documental)
│   │   ├── modelos.js               ← carrega textos dos modelos institucionais
│   │   ├── pdf.js                   ← geração de PDF via pdfkit
│   │   └── assinatura.js            ← placeholder para integração de assinatura digital
│   └── middleware/
│       └── upload.js                ← multer para upload de documentos
│
└── frontend/
    └── src/
        ├── App.jsx                  ← roteamento principal
        ├── lib/api.js               ← cliente axios (baseURL: /api via Vite proxy)
        ├── pages/
        │   ├── Dashboard.jsx        ← visão geral + métricas
        │   ├── Cadastro.jsx         ← Etapa 1: cadastro do prestador (4 sub-etapas)
        │   ├── AnaliseDocumental.jsx ← Etapa 2: análise de documentos
        │   ├── GeracaoContrato.jsx  ← Etapas 3–4: geração e aprovação da minuta
        │   ├── Assinatura.jsx       ← Etapas 6–7: assinatura e arquivamento
        │   ├── Vigencia.jsx         ← Etapas 8–9: monitoramento e decisão de renovação
        │   └── Relatorios.jsx       ← Etapa 10: relatórios e dashboards
        └── components/
            ├── Sidebar.jsx
            └── ui.jsx               ← componentes reutilizáveis (Button, Card, Badge, etc.)
```

---

## Fluxo do sistema (10 etapas)

| # | Etapa | Responsável | Tela |
|---|---|---|---|
| 1 | Cadastro do prestador + documentos | Assistente administrativo | Cadastro |
| 2 | Análise documental automática | Sistema (Claude API) | Análise Documental |
| 3 | Geração automática da minuta | Sistema (Claude API) | Geração de Contrato |
| 4 | Aprovação da minuta pelo gestor | Gestor contratual | Geração de Contrato |
| 5 | Conversão para PDF | Sistema | Geração de Contrato → botão Baixar PDF |
| 6 | Assinatura digital | Partes + testemunhas | Assinatura |
| 7 | Arquivamento automático | Sistema | Assinatura → botão Arquivar |
| 8 | Monitoramento de vigência (alertas 30/15/7 dias) | Sistema | Vigência |
| 9 | Decisão: renovar / encerrar / substituir | Gestor contratual | Vigência |
| 10 | Relatórios e dashboards | Gestores | Relatórios |

---

## Variáveis de ambiente

Veja `backend/.env.example`. As três variáveis relevantes:

| Variável | Descrição |
|---|---|
| `DATABASE_URL` | Caminho do SQLite. Padrão: `file:./dev.db` |
| `ANTHROPIC_API_KEY` | Chave da API Anthropic. Sem chave, o sistema usa respostas simuladas (modo demo). |
| `PORT` | Porta do backend. Padrão: `3001` |

---

## Stack técnica

| Camada | Tecnologia |
|---|---|
| Backend | Node.js + Express 5 |
| ORM | Prisma 5 + SQLite |
| Frontend | React 19 + Vite 8 |
| Estilização | Tailwind CSS v4 |
| IA | Anthropic Claude (`claude-sonnet-4-6`) |
| PDF | pdfkit |
| Processo | pm2 |

> **Nota Prisma:** fixado em v5 — a v7 mudou o modelo de datasource e não é compatível com `url = env("DATABASE_URL")` simples no schema.

> **Nota Tailwind:** v4 não usa `tailwind.config.js`. Configuração via `@import "tailwindcss"` no CSS.

---

## Modo demonstração

O seed popula 13 prestadores fictícios cobrindo todas as etapas do fluxo. Para resetar:

```
GET /api/dev/reset   ← apaga tudo e re-executa o seed
```

Ou pelo botão "Resetar tutorial" no Dashboard.

---

## Decisões técnicas pendentes (pré-produção)

| # | Decisão |
|---|---|
| 1 | Ferramenta de assinatura digital (DocuSign, D4Sign, Gov.br) |
| 2 | Banco de produção (migrar SQLite → PostgreSQL via Prisma) |
| 3 | Conformidade LGPD + criptografia de dados sensíveis |
| 4 | Fluxo detalhado de substituição contratual (Etapa 9) |

---

*Versão atual: v0.2.0 — pré-produção, uso exclusivo com dados fictícios.*
