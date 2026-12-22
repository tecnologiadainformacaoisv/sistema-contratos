# Sistema de Gestão de Contratos — ISV

> Arquivo de contexto para Claude Code. Leia este arquivo inteiro antes de qualquer tarefa.

---

## Ecossistema (ISV / Desenvolvimento)

Este projeto fica em `Desenvolvimento/sistemas/administrativo/sistema-contratos/`. Padrões globais:

- **Referência de comandos e agentes:** `Desenvolvimento/docs/padroes/comandos-claude.md`
- **Template de CLAUDE.md:** `Desenvolvimento/shared/templates/CLAUDE.template.md`
- **Assets/estilos/componentes compartilhados:** `Desenvolvimento/shared/`

> ⚠️ NÃO ler nem indexar outras pastas de `Desenvolvimento/sistemas/` sem solicitação explícita.

---

## Visão geral

Sistema web para criação, gestão e controle de contratos administrativos do **Instituto São Vicente (ISV)**, com unidades em Fortaleza, Caucaia, Maracanaú, Sobral e outros municípios do Ceará.

**Objetivo:** automatizar o ciclo completo de contratos de prestadores de serviço — do cadastro até o encerramento — eliminando controle manual em planilhas.

**Versão atual:** `0.2.0` (pré-produção, MVP em demo/teste)

---

## Stack

| Camada | Tecnologia |
|---|---|
| Backend | Node.js + Express 5 + Prisma 5 + SQLite (`dev.db`) |
| Frontend | React 19 + Vite 8 + Tailwind CSS v4 + React Router v7 |
| HTTP Client | Axios |
| PDF | PDFKit |
| AI | `@anthropic-ai/sdk` — modelo `claude-sonnet-4-6` |
| Processo | PM2 (`ecosystem.config.js`) |

---

## Estrutura real do projeto

```
/
├── CLAUDE.md
├── package.json              ← scripts raiz (install:all, dev:backend, dev:frontend, seed)
├── ecosystem.config.js       ← PM2 (3 apps: isv-backend, isv-frontend, isv-tunel/ngrok)
├── iniciar.bat
├── prototype/
│   └── sistema_contratos.html  ← referência visual (NÃO editar)
├── docs/                     ← PDFs/DOCXs de especificação originais
├── backend/
│   ├── server.js             ← Helmet + CORS allowlist (localhost + ngrok/cloudflare patterns)
│   ├── prismaClient.js
│   ├── constants.js          ← enums + UNIDADES_MEDIDA, SETORES, GESTORES_POR_SETOR
│   ├── prisma/
│   │   ├── schema.prisma
│   │   ├── dev.db
│   │   ├── seed.js
│   │   └── seedData.js       ← 13 prestadores fictícios, todas as etapas
│   ├── middleware/
│   │   ├── upload.js         ← multer disk (docs prestador) + ALLOWED_MIMES export
│   │   └── uploadAssinado.js ← multer memory (contrato assinado avulso)
│   ├── routes/
│   │   ├── prestadores.js
│   │   ├── contratos.js
│   │   ├── documentos.js
│   │   ├── alertas.js
│   │   ├── modelos.js
│   │   └── dev.js            ← endpoints de reset/seed (bloqueado em NODE_ENV=production)
│   ├── services/
│   │   ├── claude.js         ← integração Anthropic (fallback simulado sem API key)
│   │   ├── pdf.js            ← geração de PDF via PDFKit (inclui unidadeMedida na cláusula 3ª)
│   │   ├── assinatura.js     ← stub: enviarParaAssinatura() — SMTP não configurado ainda
│   │   ├── arquivamento.js   ← arquivarPdf() — salva buffer em disco, retorna caminho
│   │   ├── modelos.js
│   │   └── seedService.js
│   └── modelos/              ← templates reais de contrato do ISV (NÃO editar cláusulas fixas)
└── frontend/
    └── src/
        ├── pages/
        │   ├── Dashboard.jsx
        │   ├── Cadastro.jsx       ← campos: setor (obrigatório), unidadeMedida (opcional)
        │   ├── AnaliseDocumental.jsx
        │   ├── GeracaoContrato.jsx ← ValidacaoContainer antes de aprovar + enviar
        │   ├── Assinatura.jsx     ← só AGUARDANDO_ASSINATURA; upload avulso de assinado
        │   ├── Vigencia.jsx
        │   └── Relatorios.jsx
        └── components/
            ├── Sidebar.jsx
            └── ui.jsx
```

---

## Schema do banco (Prisma/SQLite)

**Modelos:** `Prestador`, `Documento`, `Contrato`, `Aditivo`, `LogAprovacao`

Enums implementados como String (SQLite não suporta enum nativo no Prisma); valores definidos em `backend/constants.js`:

- `StatusPrestador`: `CADASTRO_PENDENTE | EM_ANALISE | DOCUMENTACAO_OK | DOCUMENTACAO_PENDENTE`
- `StatusContrato`: `MINUTA_GERADA | AGUARDANDO_APROVACAO | APROVADO | AGUARDANDO_ASSINATURA | ATIVO | VENCIDO | ENCERRADO | SUBSTITUIDO`
- `StatusDocumento`: `OK | VENCIDO | AUSENTE | INCOMPLETO`
- `TipoAditivo`: `RENOVACAO | ENCERRAMENTO | SUBSTITUICAO`

**Campos adicionados (sessão 2026-06-30):**
- `Prestador.unidadeMedida String?` — unidade do valor contratual (kg, un, litro, etc.). Opcional: contratos de valor fixo não precisam preencher.
- `Prestador.setor String?` — setor responsável (Administrativo / RH / Compras / Financeiro). Obrigatório no cadastro. Usado futuramente para roteamento automático de alertas de vencimento por e-mail.
- `Contrato.metodoAssinatura String?` — registra como o contrato foi assinado ao fazer upload do arquivo assinado (Gov.br, DocuSign, Físico/Escaneado, etc.).

**Constantes adicionais em `backend/constants.js`:**
- `UNIDADES_MEDIDA` — array com unidades comuns (kg, un, litro, pacote, etc.)
- `SETORES` — `{ ADMINISTRATIVO, RH, COMPRAS, FINANCEIRO }`
- `GESTORES_POR_SETOR` — mapeamento setor → gestores (Juliano/Gean=Admin, Brena=RH, Brenda=Compras, Tati=Financeiro)

**⚠️ Ao rodar `npx prisma migrate dev` no Windows com PM2:** parar `isv-backend` primeiro (`pm2 stop isv-backend`), rodar a migration/generate, depois `pm2 restart isv-backend`. O processo PM2 mantém lock no `.dll` do Prisma.

---

## Status de implementação por etapa

| # | Etapa | Status |
|---|---|---|
| 1 | Cadastro do prestador | ✅ Implementado |
| 2 | Análise documental (Claude API) | ✅ Implementado (fallback simulado sem key) |
| 3 | Geração de minuta (Claude API) | ✅ Implementado com modelos reais do ISV |
| 4 | Aprovação pelo gestor | ✅ Implementado com log de auditoria |
| 5 | Conversão para PDF (PDFKit) | ✅ Implementado |
| 6 | Assinatura digital | ✅ UI implementada (ferramenta real pendente) |
| 7 | Arquivamento automático | ✅ Implementado (pós-assinatura) |
| 8 | Monitoramento de vigência | ✅ Alertas 30/15/7 dias |
| 9 | Renovação / Encerramento / Substituição | ✅ Renovação e encerramento implementados |
| 10 | Relatórios e dashboard | ✅ Implementado (filtros avançados = v2) |

---

## Decisões técnicas pendentes

| # | Decisão | Impacto |
|---|---|---|
| 1 | Quantidade exata de certidões negativas (proposta diz 5) | Formulário etapa 1 |
| 2 | Ferramenta de assinatura digital (DocuSign / D4Sign / Gov.br) | Integração etapa 6 |
| 3 | Fluxo detalhado de substituição contratual | Lógica etapa 9 |
| 4 | Filtros por município e gestor no dashboard | Segunda versão (etapa 10) |

---

## Integração Claude API

### Geração de minuta (etapa 3)
```
model: claude-sonnet-4-6
System: gerador de minutas institucionais — mantém cláusulas fixas, preenche variáveis
User: [dados do prestador JSON] + [modelo de contrato selecionado]
```

### Análise documental (etapa 2)
```
model: claude-sonnet-4-6
System: validador de documentos — retorna JSON { valido, pendencias, documentos_verificados }
User: [lista de documentos com metadados]
```

`backend/services/claude.js` tem fallback simulado quando `ANTHROPIC_API_KEY` não está configurada.

---

## Padrões de desenvolvimento

- Perguntar antes de alterar lógica de negócio das etapas
- Nunca modificar cláusulas fixas dos modelos de contrato em `backend/modelos/`
- Toda decisão do gestor (aprovação, renovação, encerramento) registrada em `LogAprovacao` com timestamp e usuário
- Dados sensíveis (CNPJ, bancários): criptografar em repouso antes de ir para produção
- LGPD: dados de prestadores usados exclusivamente para fins contratuais
- Versionamento: **Semantic Versioning** — `MAJOR` permanece 0 em pré-produção
- Commits: **Conventional Commits** (`feat:`, `fix:`, `chore:`, `docs:`, `refactor:`)
- Encerrar sessões com `git status` limpo

---

## Contexto organizacional

- **Organização:** Instituto São Vicente (ISV)
- **Setor:** Administrativo/Contratual
- **Municípios:** Fortaleza, Caucaia, Maracanaú, Sobral e outros
- **Volume estimado:** ~142 contratos ativos, ~8 novos/mês
- **Responsável de TI:** Henrique (TI — ISV)

---

## Demo / Seed

- `npm run seed` — popula banco com 13 prestadores fictícios cobrindo todas as etapas
- Botão "Resetar tutorial" na UI — chama `routes/dev.js` para reset completo
- `backend/services/claude.js` — fallback simulado ativo sem `ANTHROPIC_API_KEY`

---

## Referências

- Protótipo visual: `prototype/sistema_contratos.html`
- Documentos de especificação originais: `docs/`
- Comandos Claude Code: `Desenvolvimento/docs/padroes/comandos-claude.md`
- Template CLAUDE.md: `Desenvolvimento/shared/templates/CLAUDE.template.md`

---

## Estado atual do desenvolvimento

> Última atualização: 2026-06-30

- **Versão:** `0.2.0` — MVP funcional em demo/teste. Branch `master`.
- **Todas as 10 etapas do fluxo têm implementação** (ver tabela "Status de implementação por etapa"); o MVP foi validado por Vitor (Assistente de Compras — testador em tempo real).
- **Fluxo end-to-end operante:** cadastro → análise documental → geração de minuta → validação/aprovação gestor → envio automático ao fornecedor (stub) → PDF download + upload do assinado → arquivamento → monitoramento de vigência → renovação/encerramento.

### Melhorias implementadas em 2026-06-30 (feedback de Vitor)

**Etapa 1 (Cadastro):**
- Campo `setor` obrigatório adicionado ao formulário (Select: Administrativo / RH / Compras / Financeiro)
- Campo `unidadeMedida` opcional adicionado ao lado do valor mensal (kg, un, litro, etc.)
- Unidade aparece no review e no PDF (Cláusula 3ª)

**Etapa 5 (Aprovação + Envio):**
- Fluxo encurtado: ao clicar "Aprovar", abre `ValidacaoContainer` com resumo dos dados (prestador, CNPJ, setor, objeto, valor, vigência)
- Após confirmação: `POST /contratos/:id/aprovar` → aprova + chama stub `enviarParaAssinatura()` + transição automática para `AGUARDANDO_ASSINATURA` + log `ENVIADO_FORNECEDOR`
- **SMTP não configurado ainda** — e-mails estão atrelados ao setor (ex: administrativo@institutosaovicente...). Isso se configura depois usando o campo `setor` já salvo no prestador.
- Download do PDF ainda disponível em qualquer momento para envio avulso ao fornecedor

**Tela Assinatura (Etapa 6):**
- Contratos chegam aqui já em `AGUARDANDO_ASSINATURA` (não precisa mais clicar "Enviar para assinatura")
- Upload do contrato assinado: select de método (Gov.br, DocuSign, Físico/Escaneado, etc.) + anexo PDF/imagem
- `POST /contratos/:id/upload-assinado` → salva buffer via `arquivarPdf()`, registra `metodoAssinatura`, muda status para `ATIVO`

**Segurança (hardening inicial):**
- `helmet` adicionado em `server.js`
- CORS restrito: `FRONTEND_URL` env + padrões de túnel (`.ngrok-free.dev`, `.trycloudflare.com`, etc.)
- Rotas dev bloqueadas em `NODE_ENV=production`
- Upload com allowlist MIME (PDF/JPG/PNG), UUID nos nomes de arquivo, limite 10 MB

**Etapas 7/8 (Alertas de vencimento):**
- Mapeamento setor→gestores em `constants.js` (`GESTORES_POR_SETOR`)
- Mecanismo de envio de e-mail ainda NÃO implementado — aguarda decisão de SMTP/Workspace

### Pendências conhecidas

| Item | Status |
|---|---|
| Etapa 6 — arquivamento em dois locais (plataforma + Drive existente) | ⏳ NÃO INICIADO — decisão de fluxo pendente |
| Etapas 7/8 — envio real de alertas por e-mail | ⏳ SMTP a configurar depois (setor já salvo no prestador) |
| Etapa 9 — aditivos/distratos com templates fixos | ⏳ Aguardando Henrique fornecer os modelos |
| Assinatura digital real (DocuSign/D4Sign/Gov.br) | ⏳ Decisão técnica pendente |
| Filtros avançados dashboard (município/gestor) | 🔜 v2 |
| Criptografia dados sensíveis (CNPJ/bancários) em repouso | 🔜 pré-produção |
| Substituição contratual (etapa 9) | ⏳ Renovação e encerramento OK; substituição parcial |

### Commits pendentes (não commitados ainda)

As mudanças de 2026-06-30 estão no working tree mas **ainda não foram commitadas**. Ao iniciar nova sessão: checar `git status` e fazer commit antes de novas mudanças.

## Decisões técnicas tomadas

- **Stack definida:** Node + Express 5 + Prisma 5 + SQLite no backend; React 19 + Vite 8 + Tailwind v4 + React Router v7 no frontend. PM2 (`ecosystem.config.js`) gerencia 3 processos: `isv-backend`, `isv-frontend`, `isv-tunel` (ngrok fixo).
- **Enums como String** no schema Prisma (SQLite não suporta enum nativo); valores canônicos centralizados em `backend/constants.js`.
- **Claude API (`claude-sonnet-4-6`)** para análise documental (etapa 2) e geração de minuta (etapa 3), com **fallback simulado** em `backend/services/claude.js` quando `ANTHROPIC_API_KEY` não está configurada.
- **Modelos reais de contrato do ISV** integrados na geração de minutas; cláusulas fixas em `backend/modelos/` nunca devem ser alteradas por código.
- **Auditoria:** toda decisão do gestor (aprovação/renovação/encerramento) registrada em `LogAprovacao` com timestamp e usuário.
- **Parsing de valores no formato BR** (ex.: `1.500,00` → `1500`) corrigido no cadastro.
- **PDF via PDFKit** (geração programática), não template HTML→PDF.
- **Setor do prestador** é o hook para roteamento futuro de e-mails de alerta e envio de contrato. NÃO adicionar campo de e-mail individual ao prestador — e-mails ficam no nível do setor organizacional.

## Próximos passos

1. **Commitar mudanças pendentes** da sessão 2026-06-30 (etapas 1, 5, 6-parcial, 7/8-parcial + segurança).
2. **Etapa 6 — Drive:** decidir fluxo (Google Drive API automático vs. link manual para pasta existente) e implementar.
3. **Etapas 7/8 — e-mail:** configurar SMTP/Google Workspace; mapear endereços de e-mail por setor e ligar ao `GESTORES_POR_SETOR`.
4. **Etapa 5 — e-mail real:** substituir stub `enviarParaAssinatura()` por envio real usando e-mail do setor do prestador.
5. **Etapa 9 — aditivos/distratos:** aguardar Henrique fornecer os modelos de template; implementar geração com preenchimento automático de dados do prestador.
6. **Produção:** criptografar dados sensíveis (CNPJ/bancários); revisar conformidade LGPD; subir `MAJOR` para 1 ao sair de pré-produção.
