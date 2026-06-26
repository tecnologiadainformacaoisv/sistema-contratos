# Sistema de Gestão de Contratos — ISV

> Arquivo de contexto para Claude Code. Leia este arquivo inteiro antes de qualquer tarefa.

---

## Ecossistema (ISV / Desenvolvimento)

Este projeto fica em `Desenvolvimento/projeto-sistema-contratos/`. Padrões globais:

- **Referência de comandos e agentes:** `../COMANDOS-CLAUDE.md`
- **Template de CLAUDE.md:** `../shared/CLAUDE.template.md`
- **Assets/estilos/componentes compartilhados:** `../shared/`

> ⚠️ NÃO ler nem indexar outras pastas `projeto-*` ou `pessoal-*` sem solicitação explícita.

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
├── ecosystem.config.js       ← PM2
├── iniciar.bat
├── prototype/
│   └── sistema_contratos.html  ← referência visual (NÃO editar)
├── docs/                     ← PDFs/DOCXs de especificação originais
├── backend/
│   ├── server.js
│   ├── prismaClient.js
│   ├── constants.js          ← enums (status, tipos) — validação central
│   ├── prisma/
│   │   ├── schema.prisma
│   │   ├── dev.db
│   │   ├── seed.js
│   │   └── seedData.js       ← 13 prestadores fictícios, todas as etapas
│   ├── routes/
│   │   ├── prestadores.js
│   │   ├── contratos.js
│   │   ├── documentos.js
│   │   ├── alertas.js
│   │   ├── modelos.js
│   │   └── dev.js            ← endpoints de reset/seed para demo
│   ├── services/
│   │   ├── claude.js         ← integração Anthropic (fallback simulado sem API key)
│   │   ├── pdf.js            ← geração de PDF via PDFKit
│   │   ├── assinatura.js
│   │   ├── arquivamento.js
│   │   ├── modelos.js
│   │   └── seedService.js
│   └── modelos/              ← templates reais de contrato do ISV
└── frontend/
    └── src/
        ├── pages/
        │   ├── Dashboard.jsx
        │   ├── Cadastro.jsx
        │   ├── AnaliseDocumental.jsx
        │   ├── GeracaoContrato.jsx
        │   ├── Assinatura.jsx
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
- Comandos Claude Code: `../COMANDOS-CLAUDE.md`
- Template CLAUDE.md: `../shared/CLAUDE.template.md`

---

## Estado atual do desenvolvimento

> Última atualização: 2026-06-26

- **Versão:** `0.2.0` — MVP funcional em demo/teste. Branch `master`.
- **Todas as 10 etapas do fluxo têm implementação** (ver tabela "Status de implementação por etapa"); o MVP foi validado por um testador (marca d'água "TESTANDO" já removida após confirmação de acesso).
- **Fluxo end-to-end operante:** cadastro de prestador → análise documental (Claude API) → geração de minuta com modelos reais do ISV → aprovação com log de auditoria → PDF (PDFKit) → assinatura (UI) → arquivamento automático → monitoramento de vigência (alertas 30/15/7 dias) → renovação/encerramento.
- **Demo pronta:** `npm run seed` popula 13 prestadores fictícios cobrindo todas as etapas; botão "Resetar tutorial" reseta via `routes/dev.js`.
- **Pendências conhecidas (não bloqueiam o MVP):**
  - Assinatura digital tem só a UI — falta integrar ferramenta real (DocuSign/D4Sign/Gov.br).
  - Filtros avançados do dashboard (por município/gestor) ficaram para v2.
  - Substituição contratual implementada parcialmente (renovação e encerramento completos).

## Decisões técnicas tomadas

- **Stack definida:** Node + Express 5 + Prisma 5 + SQLite no backend; React 19 + Vite 8 + Tailwind v4 + React Router v7 no frontend. PM2 (`ecosystem.config.js`) gerencia os processos.
- **Enums como String** no schema Prisma (SQLite não suporta enum nativo); valores canônicos centralizados em `backend/constants.js`.
- **Claude API (`claude-sonnet-4-6`)** para análise documental (etapa 2) e geração de minuta (etapa 3), com **fallback simulado** em `backend/services/claude.js` quando `ANTHROPIC_API_KEY` não está configurada — permite rodar a demo sem chave.
- **Modelos reais de contrato do ISV** integrados na geração de minutas; cláusulas fixas em `backend/modelos/` nunca devem ser alteradas por código.
- **Auditoria:** toda decisão do gestor (aprovação/renovação/encerramento) registrada em `LogAprovacao` com timestamp e usuário.
- **Parsing de valores no formato BR** (ex.: `1.500,00` → `1500`) corrigido no cadastro.
- **PDF via PDFKit** (geração programática), não template HTML→PDF.

## Próximos passos

1. **Resolver as decisões técnicas pendentes** (ver tabela acima): quantidade de certidões negativas, ferramenta de assinatura digital, fluxo detalhado de substituição contratual.
2. **Integrar assinatura digital real** na etapa 6 (hoje só UI).
3. **Endurecer para produção:** criptografar dados sensíveis (CNPJ/bancários) em repouso; revisar conformidade LGPD.
4. **v2 do dashboard:** filtros avançados por município e gestor (etapa 10).
5. Completar o fluxo de **substituição contratual** (etapa 9).
6. Quando sair de pré-produção, subir `MAJOR` para 1.
